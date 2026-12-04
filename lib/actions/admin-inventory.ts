"use server";

import { revalidatePath } from "next/cache";

import { adminErrorState, failure, success } from "@/lib/admin/action-helpers";
import { writeAudit } from "@/lib/admin/audit";
import { requireStaffPermission } from "@/lib/auth/session";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { ActionState } from "@/lib/actions/types";
import { stockAdjustmentSchema } from "@/lib/validation/schemas";
import type { StockMovementType } from "@/lib/types";

export async function adjustStockAction(
  _previous: ActionState,
  formData: FormData
): Promise<ActionState> {
  try {
    const staff = await requireStaffPermission("inventory.manage");
    const parsed = stockAdjustmentSchema.safeParse({
      productId: formData.get("productId"),
      movementType: formData.get("movementType"),
      quantity: formData.get("quantity"),
      direction: formData.get("direction"),
      batchId: formData.get("batchId") || undefined,
      batchNumber: formData.get("batchNumber") || undefined,
      expiryDate: formData.get("expiryDate") || undefined,
      supplierId: formData.get("supplierId") || undefined,
      note: formData.get("note") || undefined
    });

    if (!parsed.success) {
      const first = parsed.error.issues[0];
      return failure(first ? `Données invalides : ${first.message}` : "Données invalides.");
    }

    const data = parsed.data;
    if (data.movementType === "receipt" && (!data.batchNumber || !data.expiryDate)) {
      return failure(
        "Une réception exige un numéro de lot et une date d’expiration pour la traçabilité."
      );
    }
    if (data.movementType === "receipt" && data.direction !== "increase") {
      return failure("Une réception augmente toujours le stock.");
    }
    if (data.movementType === "damage" && data.direction !== "decrease") {
      return failure("Une avarie diminue toujours le stock.");
    }

    const delta =
      data.direction === "increase" ? data.quantity : -data.quantity;

    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.rpc("adjust_stock", {
      p_product_id: data.productId,
      p_quantity_delta: delta,
      p_movement_type: data.movementType as StockMovementType,
      p_batch_id: data.batchId ?? null,
      p_batch_number: data.batchNumber ?? null,
      p_expiry_date: data.expiryDate ?? null,
      p_supplier_id: data.supplierId ?? null,
      p_note: data.note ?? null
    });

    if (error) return adminErrorState(error);

    await writeAudit({
      actor: staff,
      action: "inventory.adjustment_requested",
      entityType: "product",
      entityId: data.productId,
      after: {
        movement_type: data.movementType,
        delta,
        batch_number: data.batchNumber ?? null,
        expiry_date: data.expiryDate ?? null,
        note: data.note ?? null
      }
    });

    revalidatePath("/admin/inventory");
    revalidatePath("/admin/batches");
    revalidatePath("/admin/products");
    revalidatePath("/shop");
    return success(
      `Mouvement enregistré (${delta > 0 ? "+" : ""}${delta} unité${Math.abs(delta) > 1 ? "s" : ""}).`
    );
  } catch (error) {
    return adminErrorState(error);
  }
}

export async function updateBatchExpiryAction(
  _previous: ActionState,
  formData: FormData
): Promise<ActionState> {
  try {
    const staff = await requireStaffPermission("inventory.manage");
    const batchId = String(formData.get("batchId") ?? "");
    const expiryDate = String(formData.get("expiryDate") ?? "").trim();
    if (!/^[0-9a-f-]{36}$/i.test(batchId)) return failure("Lot invalide.");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(expiryDate)) return failure("Date d’expiration invalide.");

    const admin = createSupabaseAdminClient();
    const { data: before } = await admin
      .from("batches")
      .select("expiry_date, batch_number, product_id")
      .eq("id", batchId)
      .maybeSingle();
    if (!before) return failure("Lot introuvable.");

    const { error } = await admin
      .from("batches")
      .update({ expiry_date: expiryDate })
      .eq("id", batchId);
    if (error) return adminErrorState(error);

    await writeAudit({
      actor: staff,
      action: "batch.expiry_updated",
      entityType: "batch",
      entityId: batchId,
      before: { expiry_date: before.expiry_date },
      after: { expiry_date: expiryDate }
    });

    revalidatePath("/admin/batches");
    return success("Date d’expiration corrigée.");
  } catch (error) {
    return adminErrorState(error);
  }
}
