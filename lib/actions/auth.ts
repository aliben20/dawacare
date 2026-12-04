"use server";

import { redirect } from "next/navigation";
import { cookies } from "next/headers";

import { isSupabaseConfigured, siteUrl } from "@/lib/env";
import { demoSessionCookie } from "@/lib/demo/session";
import { getDictionary } from "@/lib/i18n/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
  signupSchema
} from "@/lib/validation/schemas";
import { errorState, successState, type ActionState } from "@/lib/actions/types";

function safeNext(value: FormDataEntryValue | null): string {
  if (typeof value !== "string") return "";
  if (!value.startsWith("/") || value.startsWith("//")) return "";
  return value;
}

function authErrorMessage(message: string, t: Awaited<ReturnType<typeof getDictionary>>["t"]) {
  const lower = message.toLowerCase();
  if (lower.includes("invalid login") || lower.includes("invalid credentials")) {
    return t.errors.invalid_credentials;
  }
  if (lower.includes("email not confirmed")) return t.errors.email_not_confirmed;
  if (lower.includes("rate limit") || lower.includes("too many")) return t.errors.rate_limited;
  if (lower.includes("already registered") || lower.includes("already exists")) {
    return t.errors.duplicate_email;
  }
  if (lower.includes("password")) return t.errors.weak_password;
  return t.errors.generic;
}

export async function loginAction(
  _previous: ActionState,
  formData: FormData
): Promise<ActionState> {
  const { t } = await getDictionary();

  if (!isSupabaseConfigured) return errorState(t.errors.not_configured);

  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password")
  });
  if (!parsed.success) return errorState(t.errors.invalid_input);

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
    if (error) return errorState(authErrorMessage(error.message, t));
    if (!data.user) return errorState(t.errors.generic);

    const { data: staff } = await supabase
      .from("staff_members")
      .select("role, is_active")
      .eq("user_id", data.user.id)
      .maybeSingle();

    const requestedNext = safeNext(formData.get("next"));

    if (staff?.is_active) {
      return successState(undefined, {
        redirectTo: `/mfa?next=${encodeURIComponent(
          requestedNext.startsWith("/admin") ? requestedNext : "/admin"
        )}`
      });
    }

    const destination =
      requestedNext.startsWith("/account") || requestedNext.startsWith("/checkout")
        ? requestedNext
        : "/account";

    return successState(undefined, { redirectTo: destination });
  } catch {
    return errorState(t.errors.generic);
  }
}

export async function signupAction(
  _previous: ActionState,
  formData: FormData
): Promise<ActionState> {
  const { t } = await getDictionary();

  if (!isSupabaseConfigured) return errorState(t.errors.not_configured);

  const parsed = signupSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword")
  });
  if (!parsed.success) return errorState(t.errors.invalid_input);

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        data: {
          full_name: parsed.data.fullName,
          phone: parsed.data.phone ?? null
        },
        emailRedirectTo: `${siteUrl}/auth/callback?next=/account`
      }
    });

    if (error) return errorState(authErrorMessage(error.message, t));
    if (data.session) return successState(undefined, { redirectTo: "/account" });
    return successState(t.auth.checkEmail);
  } catch {
    return errorState(t.errors.generic);
  }
}

export async function requestPasswordResetAction(
  _previous: ActionState,
  formData: FormData
): Promise<ActionState> {
  const { t } = await getDictionary();
  if (!isSupabaseConfigured) return errorState(t.errors.not_configured);

  const parsed = forgotPasswordSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) return errorState(t.errors.invalid_input);

  try {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.resetPasswordForEmail(parsed.data.email, {
      redirectTo: `${siteUrl}/auth/callback?next=/reset-password`
    });
  } catch {
    // Deliberately return the same response to prevent account enumeration.
  }

  return successState(t.auth.resetSent);
}

export async function updatePasswordAction(
  _previous: ActionState,
  formData: FormData
): Promise<ActionState> {
  const { t } = await getDictionary();
  if (!isSupabaseConfigured) return errorState(t.errors.not_configured);

  const parsed = resetPasswordSchema.safeParse({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword")
  });
  if (!parsed.success) return errorState(t.errors.invalid_input);

  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user }
    } = await supabase.auth.getUser();
    if (!user) return errorState(t.errors.auth_required);

    const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
    if (error) return errorState(authErrorMessage(error.message, t));

    await supabase.auth.signOut({ scope: "others" });
    return successState(t.auth.emailConfirmed, { redirectTo: "/login" });
  } catch {
    return errorState(t.errors.generic);
  }
}

/**
 * Preview-mode session: only available (and only offered by the login page)
 * while Supabase is unconfigured. It grants no staff rights and is ignored
 * entirely once the real backend is set up.
 */
export async function demoSignInAction(): Promise<void> {
  if (isSupabaseConfigured) redirect("/login");
  const store = await cookies();
  store.set(demoSessionCookie, "1", {
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
    sameSite: "lax",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production"
  });
  redirect("/account");
}

export async function signOutAction(): Promise<void> {
  const store = await cookies();
  if (store.get(demoSessionCookie)?.value === "1") {
    store.delete(demoSessionCookie);
    redirect("/");
  }
  if (isSupabaseConfigured) {
    try {
      const supabase = await createSupabaseServerClient();
      await supabase.auth.signOut();
    } catch {
      // The cookie may already be invalid; redirecting still ends the UI session.
    }
  }
  redirect("/");
}
