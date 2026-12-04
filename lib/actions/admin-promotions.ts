"use server";

import { revalidatePath } from "next/cache";

import { adminErrorState, failure, success } from "@/lib/admin/action-helpers";
import { writeAudit } from "@/lib/admin/audit";
import { requireStaffPermission } from "@/lib/auth/session";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { ActionState } from "@/lib/actions/types";
import { promotionSchema } from "@/lib/validation/schemas";

function toIso(value: string): string | null {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export async function savePromotionAction(
  _previous: ActionState,
  formData: FormData
): Promise<ActionState> {
  try {
    const staff = await requireStaffPermission("promotions.manage");
    const id = String(formData.get("id") ?? "");
    const parsed = promotionSchema.safeParse({
      code: formData.get("code"),
      description: formData.get("description") || undefined,
      type: formData.get("type"),
      value: formData.get("value"),
      minOrderDzd: formData.get("minOrderDzd") || 0,
      startsAt: formData.get("startsAt"),
      endsAt: formData.get("endsAt") || undefined,
      usageLimit: formData.get("usageLimit") || undefined,
      isActive: formData.get("isActive") === "on"
    });
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      return failure(first ? `Données invalides : ${first.message}` : "Données invalides.");
    }

    const data = parsed.data;
    const startsAt = toIso(data.startsAt);
    const endsAt = data.endsAt ? toIso(data.endsAt) : null;
    if (!startsAt) return failure("Date de début invalide.");
    if (data.endsAt && !endsAt) return failure("Date de fin invalide.");
    if (endsAt && new Date(endsAt) <= new Date(startsAt)) {
      return failure("La date de fin doit être postérieure à la date de début.");
    }

    const payload = {
      code: data.code,
      description: data.description ?? null,
      type: data.type,
      value: data.value,
      min_order_dzd: data.minOrderDzd,
      starts_at: startsAt,
      ends_at: endsAt,
      usage_limit: data.usageLimit ?? null,
      is_active: data.isActive
    };

    const admin = createSupabaseAdminClient();
    if (id) {
      if (!/^[0-9a-f-]{36}$/i.test(id)) return failure("Promotion invalide.");
      const { error } = await admin.from("promotions").update(payload).eq("id", id);
      if (error) return adminErrorState(error);
    } else {
      const { error } = await admin
        .from("promotions")
        .insert({ ...payload, created_by: staff.userId });
      if (error) return adminErrorState(error);
    }

    await writeAudit({
      actor: staff,
      action: id ? "promotion.updated" : "promotion.created",
      entityType: "promotion",
      entityId: id || data.code,
      after: payload
    });
    revalidatePath("/admin/promotions");
    return success(id ? "Promotion mise à jour." : "Promotion créée.");
  } catch (error) {
    return adminErrorState(error);
  }
}

export async function togglePromotionAction(
  _previous: ActionState,
  formData: FormData
): Promise<ActionState> {
  try {
    const staff = await requireStaffPermission("promotions.manage");
    const id = String(formData.get("id") ?? "");
    const isActive = formData.get("isActive") === "1";
    if (!/^[0-9a-f-]{36}$/i.test(id)) return failure("Promotion invalide.");
    const admin = createSupabaseAdminClient();
    const { data: before } = await admin
      .from("promotions")
      .select("is_active, code")
      .eq("id", id)
      .maybeSingle();
    if (!before) return failure("Promotion introuvable.");
    const { error } = await admin
      .from("promotions")
      .update({ is_active: isActive })
      .eq("id", id);
    if (error) return adminErrorState(error);

    await writeAudit({
      actor: staff,
      action: "promotion.activation_changed",
      entityType: "promotion",
      entityId: id,
      before: { is_active: before.is_active },
      after: { is_active: isActive }
    });
    revalidatePath("/admin/promotions");
    return success(isActive ? "Promotion activée." : "Promotion désactivée.");
  } catch (error) {
    return adminErrorState(error);
  }
}
