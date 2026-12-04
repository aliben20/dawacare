import "server-only";

import { isSupabaseConfigured, supabasePublicConfig } from "@/lib/env";

const secret =
  process.env.SUPABASE_SECRET_KEY?.trim() ||
  process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
  "";

export const supabaseAdminConfig = {
  ...supabasePublicConfig,
  secret
};

export const isSupabaseAdminConfigured =
  isSupabaseConfigured && secret.length >= 20;

export function requireSupabaseAdminConfig() {
  if (!isSupabaseAdminConfigured) {
    throw new Error(
      "Supabase server credentials are not configured. Set SUPABASE_SECRET_KEY (server-only)."
    );
  }
  return supabaseAdminConfig;
}
