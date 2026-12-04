"use server";

import { revalidatePath } from "next/cache";

import { adminErrorState, failure, success } from "@/lib/admin/action-helpers";
import { writeAudit } from "@/lib/admin/audit";
import { requireStaffPermission } from "@/lib/auth/session";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { ActionState } from "@/lib/actions/types";
import {
  courierSchema,
  deliveryZoneSchema,
  shipmentSchema
} from "@/lib/validation/schemas";

function nullable(value: string | undefined): string | null {
  return value && value.length > 0 ? value : null;
}

export async function saveDeliveryZoneAction(
  _previous: ActionState,
  formData: FormData
): Promise<ActionState> {
  try {
    const staff = await requireStaffPermission("delivery.manage");
    const id = String(formData.get("id") ?? "");
    const communeIds = String(formData.get("communeIds") ?? "")
      .split(/[\s,;]+/)
      .map((value) => Number(value))
      .filter((value) => Number.isInteger(value) && value > 0);

    const parsed = deliveryZoneSchema.safeParse({
      name: formData.get("name"),
      wilayaCode: formData.get("wilayaCode"),
      feeDzd: formData.get("feeDzd"),
      freeThresholdDzd: formData.get("freeThresholdDzd") || undefined,
      minOrderDzd: formData.get("minOrderDzd") || undefined,
      estimatedDaysMin: formData.get("estimatedDaysMin") || undefined,
      estimatedDaysMax: formData.get("estimatedDaysMax") || undefined,
      coversAllCommunes: formData.get("coversAllCommunes") === "on",
      communeIds: communeIds.length ? [...new Set(communeIds)] : undefined,
      isActive: formData.get("isActive") === "on"
    });
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      return failure(first ? `Données invalides : ${first.message}` : "Données invalides.");
    }
    const data = parsed.data;
    if (!data.coversAllCommunes && (!data.communeIds || data.communeIds.length === 0)) {
      return failure(
        "Indiquez au moins une commune, ou activez « couvre toutes les communes »."
      );
    }
    if (
      data.estimatedDaysMin !== undefined &&
      data.estimatedDaysMax !== undefined &&
      data.estimatedDaysMin > data.estimatedDaysMax
    ) {
      return failure("Le délai minimum ne peut pas dépasser le délai maximum.");
    }

    const payload = {
      name: data.name,
      wilaya_code: data.wilayaCode,
      fee_dzd: data.feeDzd,
      free_delivery_threshold_dzd: data.freeThresholdDzd ?? null,
      min_order_dzd: data.minOrderDzd ?? null,
      estimated_days_min: data.estimatedDaysMin ?? null,
      estimated_days_max: data.estimatedDaysMax ?? null,
      covers_all_communes: data.coversAllCommunes,
      is_active: data.isActive
    };

    const admin = createSupabaseAdminClient();
    let zoneId = id;
    if (id) {
      if (!/^[0-9a-f-]{36}$/i.test(id)) return failure("Zone invalide.");
      const { error } = await admin.from("delivery_zones").update(payload).eq("id", id);
      if (error) return adminErrorState(error);
    } else {
      const { data: inserted, error } = await admin
        .from("delivery_zones")
        .insert(payload)
        .select("id")
        .single();
      if (error || !inserted) return adminErrorState(error ?? new Error("INSERT_FAILED"));
      zoneId = String(inserted.id);
    }

    if (data.coversAllCommunes) {
      const { error } = await admin
        .from("delivery_zone_communes")
        .delete()
        .eq("zone_id", zoneId);
      if (error) return adminErrorState(error);
    } else if (data.communeIds?.length) {
      const { error: deleteError } = await admin
        .from("delivery_zone_communes")
        .delete()
        .eq("zone_id", zoneId);
      if (deleteError) return adminErrorState(deleteError);
      const { error: insertError } = await admin
        .from("delivery_zone_communes")
        .insert(
          data.communeIds.map((communeId) => ({ zone_id: zoneId, commune_id: communeId }))
        );
      if (insertError) return adminErrorState(insertError);
    }

    await writeAudit({
      actor: staff,
      action: id ? "delivery_zone.updated" : "delivery_zone.created",
      entityType: "delivery_zone",
      entityId: zoneId,
      after: { ...payload, commune_ids: data.coversAllCommunes ? [] : data.communeIds }
    });

    revalidatePath("/admin/delivery");
    revalidatePath("/checkout");
    return success(id ? "Zone de livraison mise à jour." : "Zone de livraison créée.");
  } catch (error) {
    return adminErrorState(error);
  }
}

export async function saveCourierAction(
  _previous: ActionState,
  formData: FormData
): Promise<ActionState> {
  try {
    const staff = await requireStaffPermission("delivery.manage");
    const id = String(formData.get("id") ?? "");
    const parsed = courierSchema.safeParse({
      name: formData.get("name"),
      phone: formData.get("phone"),
      trackingUrlTemplate: formData.get("trackingUrlTemplate"),
      isActive: formData.get("isActive") === "on"
    });
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      return failure(first ? `Données invalides : ${first.message}` : "Données invalides.");
    }
    const data = parsed.data;
    const payload = {
      name: data.name,
      phone: nullable(data.phone),
      tracking_url_template: nullable(data.trackingUrlTemplate),
      is_active: data.isActive
    };
    const admin = createSupabaseAdminClient();
    if (id) {
      if (!/^[0-9a-f-]{36}$/i.test(id)) return failure("Transporteur invalide.");
      const { error } = await admin.from("couriers").update(payload).eq("id", id);
      if (error) return adminErrorState(error);
    } else {
      const { error } = await admin.from("couriers").insert(payload);
      if (error) return adminErrorState(error);
    }
    await writeAudit({
      actor: staff,
      action: id ? "courier.updated" : "courier.created",
      entityType: "courier",
      entityId: id || data.name,
      after: payload
    });
    revalidatePath("/admin/delivery");
    return success(id ? "Transporteur mis à jour." : "Transporteur créé.");
  } catch (error) {
    return adminErrorState(error);
  }
}

export async function saveShipmentAction(
  _previous: ActionState,
  formData: FormData
): Promise<ActionState> {
  try {
    const staff = await requireStaffPermission("delivery.manage");
    const parsed = shipmentSchema.safeParse({
      orderId: formData.get("orderId"),
      courierId: formData.get("courierId") || undefined,
      trackingNumber: formData.get("trackingNumber") || undefined,
      status: formData.get("status"),
      feeDzd: formData.get("feeDzd") || undefined,
      notes: formData.get("notes") || undefined
    });
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      return failure(first ? `Données invalides : ${first.message}` : "Données invalides.");
    }
    const data = parsed.data;
    const admin = createSupabaseAdminClient();

    const { data: order } = await admin
      .from("orders")
      .select("id, order_number, status")
      .eq("id", data.orderId)
      .maybeSingle();
    if (!order) return failure("Commande introuvable.");

    const { data: existing } = await admin
      .from("shipments")
      .select("*")
      .eq("order_id", data.orderId)
      .maybeSingle();

    const dispatchedAt =
      ["dispatched", "in_transit", "delivered"].includes(data.status)
        ? existing?.dispatched_at ?? new Date().toISOString()
        : existing?.dispatched_at ?? null;
    const deliveredAt =
      data.status === "delivered"
        ? existing?.delivered_at ?? new Date().toISOString()
        : existing?.delivered_at ?? null;

    const payload = {
      order_id: data.orderId,
      courier_id: data.courierId ?? null,
      tracking_number: nullable(data.trackingNumber),
      status: data.status,
      fee_dzd: data.feeDzd ?? null,
      dispatched_at: dispatchedAt,
      delivered_at: deliveredAt,
      notes: nullable(data.notes)
    };

    const { error } = await admin
      .from("shipments")
      .upsert(payload, { onConflict: "order_id" });
    if (error) return adminErrorState(error);

    await writeAudit({
      actor: staff,
      action: existing ? "shipment.updated" : "shipment.created",
      entityType: "shipment",
      entityId: existing?.id ? String(existing.id) : data.orderId,
      before: existing ?? null,
      after: payload
    });

    revalidatePath("/admin/delivery");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${data.orderId}`);
    return success("Expédition enregistrée.");
  } catch (error) {
    return adminErrorState(error);
  }
}
