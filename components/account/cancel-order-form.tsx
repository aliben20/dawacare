"use client";

import { useActionState } from "react";
import { AlertTriangle } from "lucide-react";

import { cancelOrderAction } from "@/lib/actions/orders";
import { idleState } from "@/lib/actions/types";
import type { Dictionary } from "@/lib/i18n/dictionary";

export function CancelOrderForm({
  orderId,
  t
}: {
  orderId: string;
  t: Dictionary;
}) {
  const [state, formAction, pending] = useActionState(cancelOrderAction, idleState);

  if (state.status === "success") {
    return (
      <div className="notice notice-success" role="status">
        {state.message ?? t.order.cancelSuccess}
      </div>
    );
  }

  return (
    <form action={formAction} className="admin-form" style={{ marginTop: 12 }}>
      <input type="hidden" name="orderId" value={orderId} />
      {state.status === "error" ? (
        <div className="notice notice-error" role="alert">
          <AlertTriangle size={14} aria-hidden="true" />
          <div>{state.message ?? t.errors.generic}</div>
        </div>
      ) : null}
      <div className="field">
        <label htmlFor="cancel-reason">{t.order.cancelReason}</label>
        <textarea id="cancel-reason" name="reason" maxLength={500} />
      </div>
      <button
        type="submit"
        className="button button-danger button-sm"
        disabled={pending}
        onClick={(event) => {
          if (!window.confirm(t.order.cancelConfirm)) event.preventDefault();
        }}
      >
        {pending ? t.common.saving : t.order.cancel}
      </button>
    </form>
  );
}
