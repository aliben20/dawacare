import "server-only";

import { cache } from "react";

import { isSupabaseConfigured } from "@/lib/env";
import { isSupabaseAdminConfigured } from "@/lib/env.server";
import { demoProfile, hasDemoSession } from "@/lib/demo/session";
import { roleHasPermission, type Permission, type StaffRole } from "@/lib/permissions";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

export type AdminGateState =
  | "ready"
  | "unconfigured"
  | "database"
  | "anonymous"
  | "not_staff"
  | "mfa_setup_required"
  | "mfa_required";

export interface ViewerState {
  configured: boolean;
  databaseReady: boolean;
  user: { id: string; email: string | null } | null;
  profile: Profile | null;
  staff: { role: StaffRole; is_active: boolean } | null;
  aal: "aal1" | "aal2";
}

export interface StaffContext {
  userId: string;
  email: string | null;
  role: StaffRole;
  fullName: string;
  aal: "aal1" | "aal2";
  hasVerifiedMfa: boolean;
}

export interface AdminContext {
  state: AdminGateState;
  viewer: ViewerState;
  staff: StaffContext | null;
  mfaEnrollmentRequired: boolean;
}

interface JwtClaims {
  aal?: string;
  [key: string]: unknown;
}

export function decodeJwtClaims(token: string): JwtClaims | null {
  try {
    const part = token.split(".")[1];
    if (!part) return null;
    const normalized = part.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
    const json = Buffer.from(padded, "base64").toString("utf8");
    return JSON.parse(json) as JwtClaims;
  } catch {
    return null;
  }
}

function isMissingSchemaError(message: string | undefined): boolean {
  if (!message) return false;
  const lower = message.toLowerCase();
  return (
    lower.includes("does not exist") ||
    lower.includes("could not find the table") ||
    lower.includes("schema cache") ||
    lower.includes("relation")
  );
}

export const getViewer = cache(async (): Promise<ViewerState> => {
  const empty: ViewerState = {
    configured: isSupabaseConfigured,
    databaseReady: true,
    user: null,
    profile: null,
    staff: null,
    aal: "aal1"
  };

  if (!isSupabaseConfigured) {
    if (await hasDemoSession()) {
      const demo = demoProfile();
      return {
        ...empty,
        user: { id: demo.userId, email: demo.email },
        profile: demo.profile
      };
    }
    return empty;
  }

  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error: userError
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return { ...empty, databaseReady: true };
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("id, full_name, phone, locale, created_at, updated_at")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError && isMissingSchemaError(profileError.message)) {
      return {
        ...empty,
        databaseReady: false,
        user: { id: user.id, email: user.email ?? null }
      };
    }

    const { data: staffRow, error: staffError } = await supabase
      .from("staff_members")
      .select("role, is_active")
      .eq("user_id", user.id)
      .maybeSingle();

    if (staffError && isMissingSchemaError(staffError.message)) {
      return {
        ...empty,
        databaseReady: false,
        user: { id: user.id, email: user.email ?? null },
        profile: (profile as Profile | null) ?? null
      };
    }

    const {
      data: { session }
    } = await supabase.auth.getSession();
    const claims = session?.access_token ? decodeJwtClaims(session.access_token) : null;

    return {
      configured: true,
      databaseReady: true,
      user: { id: user.id, email: user.email ?? null },
      profile: (profile as Profile | null) ?? null,
      staff: staffRow
        ? { role: staffRow.role as StaffRole, is_active: Boolean(staffRow.is_active) }
        : null,
      aal: claims?.aal === "aal2" ? "aal2" : "aal1"
    };
  } catch {
    return { ...empty, databaseReady: false };
  }
});

export const getAdminContext = cache(async (): Promise<AdminContext> => {
  const viewer = await getViewer();

  if (!viewer.configured) {
    return { state: "unconfigured", viewer, staff: null, mfaEnrollmentRequired: false };
  }
  if (!viewer.user) {
    return { state: "anonymous", viewer, staff: null, mfaEnrollmentRequired: false };
  }
  if (!viewer.databaseReady) {
    return { state: "database", viewer, staff: null, mfaEnrollmentRequired: false };
  }
  if (!viewer.staff?.is_active) {
    return { state: "not_staff", viewer, staff: null, mfaEnrollmentRequired: false };
  }
  if (!isSupabaseAdminConfigured) {
    return { state: "unconfigured", viewer, staff: null, mfaEnrollmentRequired: false };
  }

  let hasVerifiedMfa = false;
  try {
    const supabase = await createSupabaseServerClient();
    const { data: factors } = await supabase.auth.mfa.listFactors();
    hasVerifiedMfa = Boolean(
      factors?.totp?.some((factor) => factor.status === "verified")
    );
  } catch {
    hasVerifiedMfa = false;
  }

  const staff: StaffContext = {
    userId: viewer.user.id,
    email: viewer.user.email ?? null,
    role: viewer.staff.role,
    fullName: viewer.profile?.full_name || viewer.user.email || "Équipe",
    aal: viewer.aal,
    hasVerifiedMfa
  };

  if (!hasVerifiedMfa) {
    return {
      state: "mfa_setup_required",
      viewer,
      staff,
      mfaEnrollmentRequired: true
    };
  }

  if (viewer.aal !== "aal2") {
    return {
      state: "mfa_required",
      viewer,
      staff,
      mfaEnrollmentRequired: false
    };
  }

  return { state: "ready", viewer, staff, mfaEnrollmentRequired: false };
});

export class StaffActionError extends Error {
  code: "AUTH_REQUIRED" | "FORBIDDEN" | "MFA_REQUIRED" | "MFA_SETUP_REQUIRED" | "NOT_CONFIGURED";

  constructor(code: StaffActionError["code"]) {
    super(code);
    this.code = code;
  }
}

export async function requireStaffPermission(permission: Permission): Promise<StaffContext> {
  const context = await getAdminContext();

  if (context.state === "unconfigured" || context.state === "database") {
    throw new StaffActionError("NOT_CONFIGURED");
  }
  if (context.state === "anonymous") {
    throw new StaffActionError("AUTH_REQUIRED");
  }
  if (context.state === "not_staff") {
    throw new StaffActionError("FORBIDDEN");
  }
  if (context.state === "mfa_setup_required") {
    throw new StaffActionError("MFA_SETUP_REQUIRED");
  }
  if (context.state === "mfa_required" || !context.staff) {
    throw new StaffActionError("MFA_REQUIRED");
  }
  if (!roleHasPermission(context.staff.role, permission)) {
    throw new StaffActionError("FORBIDDEN");
  }

  return context.staff;
}
