import "server-only";

import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

import { requirePublicSupabaseConfig } from "@/lib/env";

export async function createSupabaseServerClient(): Promise<SupabaseClient> {
  const { url, key } = requirePublicSupabaseConfig();
  const cookieStore = await cookies();

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, {
              ...options,
              sameSite: "lax",
              secure: process.env.NODE_ENV === "production"
            });
          });
        } catch {
          // Server Components cannot write cookies. The proxy refreshes the
          // session cookie on navigation, so this is safe to ignore here.
        }
      }
    }
  });
}
