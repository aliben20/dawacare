"use server";

import { revalidatePath } from "next/cache";

import { getViewer } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/env";
import { translateError } from "@/lib/i18n/errors";
import { getDictionary } from "@/lib/i18n/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { ActionState } from "@/lib/actions/types";
import { errorState, successState } from "@/lib/actions/types";

export async function cancelOrderAction(
  _previous: ActionState,
  formData: FormData
): Promise<ActionState> {
  const { t } = await getDictionary();
  if (!isSupabaseConfigured) return errorState(t.errors.not_configured);

  const viewer = await getViewer();
  if (!viewer.user) return errorState(t.errors.auth_required);

  const orderId = String(formData.get("orderId") ?? "");
  const reason = String(formData.get("reason") ?? "").trim().slice(0, 500);

  if (!/^[0-9a-f-]{36}$/i.test(orderId)) {
    return errorState(t.errors.order_not_found);
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.rpc("cancel_my_order", {
      p_order_id: orderId,
      p_reason: reason || null
    });

    if (error) return errorState(translateError(error.message, t));

    revalidatePath("/account");
    revalidatePath("/account/orders");
    revalidatePath(`/account/orders/${orderId}`);
    return successState(t.order.cancelSuccess);
  } catch {
    return errorState(t.errors.generic);
  }
}
