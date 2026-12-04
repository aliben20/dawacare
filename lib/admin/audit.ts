import "server-only";

import { headers } from "next/headers";

import type { StaffContext } from "@/lib/auth/session";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

interface AuditInput {
  actor: StaffContext;
  action: string;
  entityType: string;
  entityId?: string | null;
  before?: Record<string, unknown> | null;
  after?: Record<string, unknown> | null;
}

export async function writeAudit(input: AuditInput): Promise<void> {
  try {
    const headerStore = await headers();
    const forwarded = headerStore.get("x-forwarded-for") ?? "";
    const ip = forwarded.split(",")[0]?.trim() || null;
    const userAgent = headerStore.get("user-agent")?.slice(0, 500) ?? null;

    const admin = createSupabaseAdminClient();
    await admin.from("audit_logs").insert({
      actor_id: input.actor.userId,
      actor_email: input.actor.email,
      actor_role: input.actor.role,
      action: input.action,
      entity_type: input.entityType,
      entity_id: input.entityId ?? null,
      before_data: input.before ?? null,
      after_data: input.after ?? null,
      ip,
      user_agent: userAgent
    });
  } catch {
    // Audit failure must not silently approve the action; callers still return
    // the operation result, and the server log records the missing audit entry.
    console.error("AUDIT_WRITE_FAILED", input.action, input.entityType, input.entityId);
  }
}
