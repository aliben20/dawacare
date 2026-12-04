"use server";

import { revalidatePath } from "next/cache";

import { adminErrorState, failure, success } from "@/lib/admin/action-helpers";
import { requireStaffPermission } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { ActionState } from "@/lib/actions/types";
import { paymentSchema } from "@/lib/validation/schemas";
import type { PaymentMethod, PaymentStatus } from "@/lib/types";

const paymentStatuses: PaymentStatus[] = [
  "unpaid",
  "pending",
  "paid",
  "partially_refunded",
  "refunded",
  "failed"
];

export async function recordPaymentAction(
  _previous: ActionState,
  formData: FormData
): Promise<ActionState> {
  try {
    await requireStaffPermission("payments.manage");
    const parsed = paymentSchema.safeParse({
      orderId: formData.get("orderId"),
      amountDzd: formData.get("amountDzd"),
      method: formData.get("method"),
      reference: formData.get("reference") || undefined,
      note: formData.get("note") || undefined
    });
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      return failure(first ? `Données invalides : ${first.message}` : "Données invalides.");
    }
    const data = parsed.data;
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.rpc("record_payment", {
      p_order_id: data.orderId,
      p_amount_dzd: data.amountDzd,
      p_method: data.method as PaymentMethod,
      p_reference: data.reference ?? null,
      p_note: data.note ?? null
    });
    if (error) return adminErrorState(error);

    revalidatePath("/admin/payments");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${data.orderId}`);
    revalidatePath(`/account/orders/${data.orderId}`);
    return success("Paiement enregistré.");
  } catch (error) {
    return adminErrorState(error);
  }
}

export async function setOrderPaymentStatusAction(
  _previous: ActionState,
  formData: FormData
): Promise<ActionState> {
  try {
    await requireStaffPermission("payments.manage");
    const orderId = String(formData.get("orderId") ?? "");
    const status = String(formData.get("status") ?? "") as PaymentStatus;
    const note = String(formData.get("note") ?? "").trim().slice(0, 500);
    if (!/^[0-9a-f-]{36}$/i.test(orderId)) return failure("Commande invalide.");
    if (!paymentStatuses.includes(status)) return failure("Statut de paiement invalide.");

    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.rpc("set_order_payment_status", {
      p_order_id: orderId,
      p_status: status,
      p_note: note || null
    });
    if (error) return adminErrorState(error);

    revalidatePath("/admin/payments");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${orderId}`);
    revalidatePath(`/account/orders/${orderId}`);
    return success("Statut de paiement mis à jour.");
  } catch (error) {
    return adminErrorState(error);
  }
}
