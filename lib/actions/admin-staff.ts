"use server";

import { revalidatePath } from "next/cache";
import type { User } from "@supabase/supabase-js";

import { adminErrorState, failure, success } from "@/lib/admin/action-helpers";
import { writeAudit } from "@/lib/admin/audit";
import { requireStaffPermission } from "@/lib/auth/session";
import { siteUrl } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { ActionState } from "@/lib/actions/types";
import { emailSchema, staffRoleSchema } from "@/lib/validation/schemas";

async function findUserByEmail(email: string): Promise<User | null> {
  const admin = createSupabaseAdminClient();
  for (let page = 1; page <= 10; page += 1) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw error;
    const users = data?.users ?? [];
    const match = users.find((user) => user.email?.toLowerCase() === email.toLowerCase());
    if (match) return match;
    if (users.length < 200) break;
  }
  return null;
}

export async function upsertStaffAction(
  _previous: ActionState,
  formData: FormData
): Promise<ActionState> {
  try {
    const actor = await requireStaffPermission("staff.manage");
    const emailResult = emailSchema.safeParse(formData.get("email"));
    const roleResult = staffRoleSchema.safeParse(formData.get("role"));
    const isActive = formData.get("isActive") === "on";
    const invite = formData.get("invite") === "on";

    if (!emailResult.success) return failure("Adresse e-mail invalide.");
    if (!roleResult.success) return failure("Rôle invalide.");

    const email = emailResult.data;
    const role = roleResult.data;
    const admin = createSupabaseAdminClient();

    let user = await findUserByEmail(email);
    if (!user && invite) {
      const { data, error } = await admin.auth.admin.inviteUserByEmail(email, {
        redirectTo: `${siteUrl}/auth/callback?next=%2Fadmin`
      });
      if (error) return adminErrorState(error);
      user = data.user;
    }
    if (!user) {
      return failure(
        "Aucun compte ne correspond à cette adresse. Cochez « inviter » pour envoyer une invitation."
      );
    }

    const { data: existing } = await admin
      .from("staff_members")
      .select("role, is_active")
      .eq("user_id", user.id)
      .maybeSingle();

    if (existing) {
      if (user.id === actor.userId && (role !== existing.role || !isActive)) {
        return failure("Vous ne pouvez pas modifier votre propre rôle ou désactiver votre compte.");
      }
      if (existing.role === "owner" && (role !== "owner" || !isActive)) {
        const { count } = await admin
          .from("staff_members")
          .select("user_id", { count: "exact", head: true })
          .eq("role", "owner")
          .eq("is_active", true);
        if ((count ?? 0) <= 1) {
          return failure("Impossible de retirer le dernier propriétaire actif.");
        }
      }
    }

    const { error } = await admin.from("staff_members").upsert(
      {
        user_id: user.id,
        role,
        is_active: isActive,
        updated_at: new Date().toISOString()
      },
      { onConflict: "user_id" }
    );
    if (error) return adminErrorState(error);

    await writeAudit({
      actor,
      action: existing ? "staff.updated" : "staff.added",
      entityType: "staff_member",
      entityId: user.id,
      before: existing ?? null,
      after: { email, role, is_active: isActive }
    });

    revalidatePath("/admin/staff");
    return success(
      existing
        ? "Accès équipe mis à jour."
        : invite && !existing && user
          ? "Invitation envoyée et accès créé."
          : "Accès équipe créé."
    );
  } catch (error) {
    return adminErrorState(error);
  }
}
