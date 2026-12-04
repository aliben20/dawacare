"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, CheckCircle2, Loader2 } from "lucide-react";

import { idleState, type ActionState } from "@/lib/actions/types";

export function ActionForm({
  action,
  children,
  submitLabel,
  pendingLabel = "Enregistrement…",
  className = "admin-form",
  danger = false,
  confirmMessage,
  hiddenFields
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  children?: React.ReactNode;
  submitLabel: string;
  pendingLabel?: string;
  className?: string;
  danger?: boolean;
  confirmMessage?: string;
  hiddenFields?: Record<string, string>;
}) {
  const [state, formAction, pending] = useActionState(action, idleState);
  const router = useRouter();

  useEffect(() => {
    if (state.status === "success" && state.redirectTo) {
      router.push(state.redirectTo);
      router.refresh();
    }
  }, [state, router]);

  return (
    <form
      action={formAction}
      className={className}
      onSubmit={(event) => {
        if (confirmMessage && !window.confirm(confirmMessage)) event.preventDefault();
      }}
    >
      {hiddenFields
        ? Object.entries(hiddenFields).map(([name, value]) => (
            <input key={name} type="hidden" name={name} value={value} />
          ))
        : null}

      {state.status === "error" ? (
        <div className="notice notice-error" role="alert">
          <AlertTriangle size={15} aria-hidden="true" />
          <div>{state.message ?? "L’opération a échoué."}</div>
        </div>
      ) : null}

      {state.status === "success" && !state.redirectTo ? (
        <div className="notice notice-success" role="status">
          <CheckCircle2 size={15} aria-hidden="true" />
          <div>{state.message ?? "Enregistré."}</div>
        </div>
      ) : null}

      {children}

      <div className="admin-form-actions">
        <button
          type="submit"
          className={danger ? "button button-danger button-sm" : "button button-dark button-sm"}
          disabled={pending}
        >
          {pending ? <Loader2 size={14} className="spin" aria-hidden="true" /> : null}
          {pending ? pendingLabel : submitLabel}
        </button>
      </div>
    </form>
  );
}
