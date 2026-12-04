"use server";

import { revalidatePath } from "next/cache";

import { adminErrorState, failure, success } from "@/lib/admin/action-helpers";
import { writeAudit } from "@/lib/admin/audit";
import { requireStaffPermission } from "@/lib/auth/session";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { ActionState } from "@/lib/actions/types";
import type { OrderStatus } from "@/lib/types";

const allowedStatuses: OrderStatus[] = [
  "pending_review",
  "confirmed",
  "preparing",
  "dispatched",
  "delivered",
  "rejected",
  "cancelled",
  "failed_delivery"
];

export async function transitionOrderAction(
  _previous: ActionState,
  formData: FormData
): Promise<ActionState> {
  try {
    const staff = await requireStaffPermission("orders.manage");
    const orderId = String(formData.get("orderId") ?? "");
    const status = String(formData.get("status") ?? "") as OrderStatus;
    const note = String(formData.get("note") ?? "").trim().slice(0, 1000);

    if (!/^[0-9a-f-]{36}$/i.test(orderId)) return failure("Commande invalide.");
    if (!allowedStatuses.includes(status)) return failure("Statut cible invalide.");

    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.rpc("transition_order", {
      p_order_id: orderId,
      p_new_status: status,
      p_note: note || null
    });

    if (error) return adminErrorState(error);

    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${orderId}`);
    revalidatePath("/account/orders");
    revalidatePath(`/account/orders/${orderId}`);
    revalidatePath("/admin/inventory");
    void staff;
    return success("Statut de la commande mis à jour.");
  } catch (error) {
    return adminErrorState(error);
  }
}

export async function updateInternalNoteAction(
  _previous: ActionState,
  formData: FormData
): Promise<ActionState> {
  try {
    const staff = await requireStaffPermission("orders.manage");
    const orderId = String(formData.get("orderId") ?? "");
    const note = String(formData.get("internalNote") ?? "").trim().slice(0, 2000);

    if (!/^[0-9a-f-]{36}$/i.test(orderId)) return failure("Commande invalide.");

    const admin = createSupabaseAdminClient();
    const { data: before } = await admin
      .from("orders")
      .select("internal_note")
      .eq("id", orderId)
      .maybeSingle();
    if (!before) return failure("Commande introuvable.");

    const { error } = await admin
      .from("orders")
      .update({ internal_note: note || null })
      .eq("id", orderId);
    if (error) return adminErrorState(error);

    await writeAudit({
      actor: staff,
      action: "order.internal_note_updated",
      entityType: "order",
      entityId: orderId,
      before: { internal_note: before.internal_note },
      after: { internal_note: note || null }
    });

    revalidatePath(`/admin/orders/${orderId}`);
    return success("Note interne enregistrée.");
  } catch (error) {
    return adminErrorState(error);
  }
}
