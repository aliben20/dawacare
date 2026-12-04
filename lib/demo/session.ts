import "server-only";

import { cookies } from "next/headers";

import { isSupabaseConfigured } from "@/lib/env";
import type { Profile } from "@/lib/types";

export const demoSessionCookie = "dc_demo_session";

export interface DemoSession {
  userId: string;
  fullName: string;
  email: string;
  profile: Profile;
}

export function demoProfile(): DemoSession {
  const now = new Date().toISOString();
  return {
    userId: "demo-user-0000-4000-8000-000000000000",
    fullName: "Client démo",
    email: "demo@preview.dawacare",
    profile: {
      id: "demo-user-0000-4000-8000-000000000000",
      full_name: "Client démo",
      phone: null,
      locale: "fr",
      created_at: now,
      updated_at: now
    }
  };
}

/** Preview sessions only exist when Supabase is NOT configured. */
export async function hasDemoSession(): Promise<boolean> {
  if (isSupabaseConfigured) return false;
  try {
    const store = await cookies();
    return store.get(demoSessionCookie)?.value === "1";
  } catch {
    return false;
  }
}
