"use server";

import { randomUUID } from "node:crypto";

import { revalidatePath } from "next/cache";

import { adminErrorState, failure, success } from "@/lib/admin/action-helpers";
import { writeAudit } from "@/lib/admin/audit";
import { requireStaffPermission } from "@/lib/auth/session";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { ActionState } from "@/lib/actions/types";
import { purchaseOrderSchema, supplierSchema } from "@/lib/validation/schemas";

function nullable(value: string | undefined): string | null {
  return value && value.length > 0 ? value : null;
}

export async function saveSupplierAction(
  _previous: ActionState,
  formData: FormData
): Promise<ActionState> {
  try {
    const staff = await requireStaffPermission("procurement.manage");
    const id = String(formData.get("id") ?? "");
    const parsed = supplierSchema.safeParse({
      name: formData.get("name"),
      contactName: formData.get("contactName"),
      phone: formData.get("phone"),
      email: formData.get("email"),
      address: formData.get("address"),
      notes: formData.get("notes"),
      isActive: formData.get("isActive") === "on"
    });
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      return failure(first ? `Données invalides : ${first.message}` : "Données invalides.");
    }
    const data = parsed.data;
    const payload = {
      name: data.name,
      contact_name: nullable(data.contactName),
      phone: nullable(data.phone),
      email: nullable(data.email),
      address: nullable(data.address),
      notes: nullable(data.notes),
      is_active: data.isActive
    };
    const admin = createSupabaseAdminClient();
    if (id) {
      if (!/^[0-9a-f-]{36}$/i.test(id)) return failure("Fournisseur invalide.");
      const { error } = await admin.from("suppliers").update(payload).eq("id", id);
      if (error) return adminErrorState(error);
    } else {
      const { error } = await admin.from("suppliers").insert(payload);
      if (error) return adminErrorState(error);
    }
    await writeAudit({
      actor: staff,
      action: id ? "supplier.updated" : "supplier.created",
      entityType: "supplier",
      entityId: id || data.name,
      after: payload
    });
    revalidatePath("/admin/suppliers");
    revalidatePath("/admin/purchase-orders");
    return success(id ? "Fournisseur mis à jour." : "Fournisseur créé.");
  } catch (error) {
    return adminErrorState(error);
  }
}

export async function createPurchaseOrderAction(
  _previous: ActionState,
  formData: FormData
): Promise<ActionState> {
  try {
    const staff = await requireStaffPermission("procurement.manage");
    let rawLines: unknown = [];
    try {
      rawLines = JSON.parse(String(formData.get("lines") ?? "[]"));
    } catch {
      return failure("Lignes de commande illisibles.");
    }

    const parsed = purchaseOrderSchema.safeParse({
      supplierId: formData.get("supplierId"),
      expectedAt: formData.get("expectedAt") || undefined,
      notes: formData.get("notes") || undefined,
      lines: rawLines
    });
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      return failure(first ? `Données invalides : ${first.message}` : "Données invalides.");
    }

    const data = parsed.data;
    const admin = createSupabaseAdminClient();
    const total = data.lines.reduce(
      (sum, line) => sum + line.quantity * line.unitCostDzd,
      0
    );
    const poNumber = `PO-${new Date()
      .toISOString()
      .slice(2, 10)
      .replace(/-/g, "")}-${randomUUID().slice(0, 6).toUpperCase()}`;

    const { data: po, error } = await admin
      .from("purchase_orders")
      .insert({
        po_number: poNumber,
        supplier_id: data.supplierId,
        status: "ordered",
        expected_at: data.expectedAt ?? null,
        total_dzd: total,
        notes: nullable(data.notes),
        created_by: staff.userId
      })
      .select("id, po_number")
      .single();
    if (error || !po) return adminErrorState(error ?? new Error("INSERT_FAILED"));

    const { error: lineError } = await admin.from("purchase_order_items").insert(
      data.lines.map((line) => ({
        purchase_order_id: po.id,
        product_id: line.productId,
        quantity: line.quantity,
        unit_cost_dzd: line.unitCostDzd
      }))
    );
    if (lineError) {
      await admin.from("purchase_orders").delete().eq("id", po.id);
      return adminErrorState(lineError);
    }

    await writeAudit({
      actor: staff,
      action: "purchase_order.created",
      entityType: "purchase_order",
      entityId: String(po.id),
      after: {
        po_number: po.po_number,
        supplier_id: data.supplierId,
        total_dzd: total,
        lines: data.lines.length
      }
    });

    revalidatePath("/admin/purchase-orders");
    return success("Commande d’achat créée.", `/admin/purchase-orders/${po.id}`);
  } catch (error) {
    return adminErrorState(error);
  }
}

export async function setPurchaseOrderStatusAction(
  _previous: ActionState,
  formData: FormData
): Promise<ActionState> {
  try {
    const staff = await requireStaffPermission("procurement.manage");
    const id = String(formData.get("id") ?? "");
    const status = String(formData.get("status") ?? "");
    if (!/^[0-9a-f-]{36}$/i.test(id)) return failure("Commande d’achat invalide.");
    if (!["ordered", "cancelled"].includes(status)) {
      return failure("Statut cible non autorisé.");
    }

    const admin = createSupabaseAdminClient();
    const { data: current } = await admin
      .from("purchase_orders")
      .select("status, po_number")
      .eq("id", id)
      .maybeSingle();
    if (!current) return failure("Commande d’achat introuvable.");
    if (["received", "partially_received", "cancelled"].includes(String(current.status))) {
      return failure("Cette commande ne peut plus changer de statut.");
    }

    const { error } = await admin
      .from("purchase_orders")
      .update({ status })
      .eq("id", id);
    if (error) return adminErrorState(error);

    await writeAudit({
      actor: staff,
      action: "purchase_order.status_changed",
      entityType: "purchase_order",
      entityId: id,
      before: { status: current.status },
      after: { status }
    });

    revalidatePath("/admin/purchase-orders");
    revalidatePath(`/admin/purchase-orders/${id}`);
    return success("Statut de la commande d’achat mis à jour.");
  } catch (error) {
    return adminErrorState(error);
  }
}

export async function receivePurchaseOrderAction(
  _previous: ActionState,
  formData: FormData
): Promise<ActionState> {
  try {
    const staff = await requireStaffPermission("procurement.manage");
    const id = String(formData.get("id") ?? "");
    if (!/^[0-9a-f-]{36}$/i.test(id)) return failure("Commande d’achat invalide.");

    const admin = createSupabaseAdminClient();
    const { data: po, error: poError } = await admin
      .from("purchase_orders")
      .select("id, po_number, status, supplier_id")
      .eq("id", id)
      .maybeSingle();
    if (poError) return adminErrorState(poError);
    if (!po) return failure("Commande d’achat introuvable.");
    if (!["ordered", "partially_received"].includes(String(po.status))) {
      return failure("Seule une commande commandée ou partiellement reçue peut être réceptionnée.");
    }

    const { data: lines, error: linesError } = await admin
      .from("purchase_order_items")
      .select("id, product_id, quantity, received_quantity")
      .eq("purchase_order_id", id);
    if (linesError) return adminErrorState(linesError);
    if (!lines?.length) return failure("Cette commande ne contient aucune ligne.");

    const rows: Array<{
      id: string;
      productId: string;
      quantity: number;
      batchNumber: string;
      expiryDate: string;
    }> = [];

    for (const line of lines) {
      const raw = String(formData.get(`receive_${line.id}`) ?? "").trim();
      if (!raw) continue;
      const quantity = Number(raw);
      if (!Number.isInteger(quantity) || quantity <= 0) {
        return failure("Les quantités reçues doivent être des entiers positifs.");
      }
      const remaining = Number(line.quantity) - Number(line.received_quantity);
      if (quantity > remaining) {
        return failure("Une quantité reçue dépasse le reliquat commandé.");
      }
      const batchNumber = String(formData.get(`batch_${line.id}`) ?? "").trim();
      const expiryDate = String(formData.get(`expiry_${line.id}`) ?? "").trim();
      if (!batchNumber || !/^\d{4}-\d{2}-\d{2}$/.test(expiryDate)) {
        return failure(
          "Chaque ligne réceptionnée exige un numéro de lot et une date d’expiration valide."
        );
      }
      rows.push({
        id: String(line.id),
        productId: String(line.product_id),
        quantity,
        batchNumber: batchNumber.slice(0, 80),
        expiryDate
      });
    }

    if (rows.length === 0) return failure("Indiquez au moins une quantité reçue.");

    const supabase = await createSupabaseServerClient();
    for (const row of rows) {
      const { error } = await supabase.rpc("adjust_stock", {
        p_product_id: row.productId,
        p_quantity_delta: row.quantity,
        p_movement_type: "receipt",
        p_batch_id: null,
        p_batch_number: row.batchNumber,
        p_expiry_date: row.expiryDate,
        p_supplier_id: po.supplier_id,
        p_note: `Réception ${po.po_number}`
      });
      if (error) {
        return failure(
          `Réception interrompue après ${rows.indexOf(row)} ligne(s) : ${error.message}. Vérifiez l’inventaire avant de réessayer.`
        );
      }
    }

    for (const row of rows) {
      const line = lines.find((entry) => String(entry.id) === row.id);
      if (!line) continue;
      const { error } = await admin
        .from("purchase_order_items")
        .update({ received_quantity: Number(line.received_quantity) + row.quantity })
        .eq("id", row.id);
      if (error) return adminErrorState(error);
    }

    const { data: refreshed } = await admin
      .from("purchase_order_items")
      .select("quantity, received_quantity")
      .eq("purchase_order_id", id);
    const fullyReceived = (refreshed ?? []).every(
      (line) => Number(line.received_quantity) >= Number(line.quantity)
    );
    const { error: statusError } = await admin
      .from("purchase_orders")
      .update({ status: fullyReceived ? "received" : "partially_received" })
      .eq("id", id);
    if (statusError) return adminErrorState(statusError);

    await writeAudit({
      actor: staff,
      action: "purchase_order.received",
      entityType: "purchase_order",
      entityId: id,
      after: {
        lines: rows.map((row) => ({
          line_id: row.id,
          quantity: row.quantity,
          batch_number: row.batchNumber,
          expiry_date: row.expiryDate
        })),
        fully_received: fullyReceived
      }
    });

    revalidatePath("/admin/purchase-orders");
    revalidatePath(`/admin/purchase-orders/${id}`);
    revalidatePath("/admin/inventory");
    revalidatePath("/admin/batches");
    return success(
      fullyReceived ? "Commande réceptionnée intégralement." : "Réception partielle enregistrée."
    );
  } catch (error) {
    return adminErrorState(error);
  }
}
