"use server";

import { revalidatePath } from "next/cache";

import { getViewer } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/env";
import { getDictionary } from "@/lib/i18n/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { profileSchema, resetPasswordSchema } from "@/lib/validation/schemas";
import { errorState, successState, type ActionState } from "@/lib/actions/types";

export async function updateProfileAction(
  _previous: ActionState,
  formData: FormData
): Promise<ActionState> {
  const { t } = await getDictionary();
  if (!isSupabaseConfigured) return errorState(t.errors.not_configured);
  const viewer = await getViewer();
  if (!viewer.user) return errorState(t.errors.auth_required);

  const parsed = profileSchema.safeParse({
    fullName: formData.get("fullName"),
    phone: formData.get("phone")
  });
  if (!parsed.success) return errorState(t.errors.invalid_input);

  try {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: parsed.data.fullName,
        phone: parsed.data.phone ?? null
      })
      .eq("id", viewer.user.id);

    if (error) return errorState(t.errors.generic);

    revalidatePath("/account");
    revalidatePath("/account/profile");
    return successState(t.account.profileSaved);
  } catch {
    return errorState(t.errors.generic);
  }
}

export async function changePasswordAction(
  _previous: ActionState,
  formData: FormData
): Promise<ActionState> {
  const { t } = await getDictionary();
  if (!isSupabaseConfigured) return errorState(t.errors.not_configured);
  const viewer = await getViewer();
  if (!viewer.user?.email) return errorState(t.errors.auth_required);

  const parsed = resetPasswordSchema.safeParse({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword")
  });
  if (!parsed.success) return errorState(t.errors.weak_password);

  const currentPassword = String(formData.get("currentPassword") ?? "");
  if (!currentPassword) return errorState(t.errors.invalid_credentials);

  try {
    const supabase = await createSupabaseServerClient();
    const { error: verifyError } = await supabase.auth.signInWithPassword({
      email: viewer.user.email,
      password: currentPassword
    });
    if (verifyError) return errorState(t.errors.invalid_credentials);

    const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
    if (error) return errorState(t.errors.weak_password);

    await supabase.auth.signOut({ scope: "others" });
    return successState(t.auth.passwordUpdated);
  } catch {
    return errorState(t.errors.generic);
  }
}
