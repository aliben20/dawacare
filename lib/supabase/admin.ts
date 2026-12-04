import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { requireSupabaseAdminConfig } from "@/lib/env.server";

let adminClient: SupabaseClient | null = null;

export function createSupabaseAdminClient(): SupabaseClient {
  if (adminClient) return adminClient;
  const { url, secret } = requireSupabaseAdminConfig();
  adminClient = createClient(url, secret, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false
    },
    global: {
      headers: {
        "X-Client-Info": "dawacare-server-admin"
      }
    }
  });
  return adminClient;
}
