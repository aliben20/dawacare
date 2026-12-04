"use server";

import { revalidatePath } from "next/cache";

import { adminErrorState, failure, success } from "@/lib/admin/action-helpers";
import { writeAudit } from "@/lib/admin/audit";
import { requireStaffPermission } from "@/lib/auth/session";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { ActionState } from "@/lib/actions/types";
import { settingsSchema } from "@/lib/validation/schemas";

export async function saveSettingsAction(
  _previous: ActionState,
  formData: FormData
): Promise<ActionState> {
  try {
    const staff = await requireStaffPermission("settings.manage");
    const parsed = settingsSchema.safeParse({
      storeName: formData.get("storeName"),
      whatsapp: formData.get("whatsapp"),
      supportEmail: formData.get("supportEmail"),
      supportPhone: formData.get("supportPhone"),
      announcementFr: formData.get("announcementFr"),
      announcementAr: formData.get("announcementAr"),
      announcementEn: formData.get("announcementEn")
    });
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      return failure(first ? `Données invalides : ${first.message}` : "Données invalides.");
    }
    const data = parsed.data;
    const values: Record<string, string> = {
      store_name: data.storeName,
      pharmacy_whatsapp: data.whatsapp ?? "",
      support_email: data.supportEmail ?? "",
      support_phone: data.supportPhone ?? "",
      announcement_fr: data.announcementFr ?? "",
      announcement_ar: data.announcementAr ?? "",
      announcement_en: data.announcementEn ?? ""
    };

    const admin = createSupabaseAdminClient();
    const { data: beforeRows } = await admin
      .from("settings")
      .select("key, value")
      .in("key", Object.keys(values));

    const rows = Object.entries(values).map(([key, value]) => ({
      key,
      value,
      is_public: true,
      updated_by: staff.userId,
      updated_at: new Date().toISOString()
    }));

    const { error } = await admin.from("settings").upsert(rows, { onConflict: "key" });
    if (error) return adminErrorState(error);

    await writeAudit({
      actor: staff,
      action: "settings.updated",
      entityType: "settings",
      entityId: "public",
      before: beforeRows ? { settings: beforeRows } : null,
      after: values
    });

    revalidatePath("/", "layout");
    revalidatePath("/admin/settings");
    return success("Paramètres enregistrés.");
  } catch (error) {
    return adminErrorState(error);
  }
}
