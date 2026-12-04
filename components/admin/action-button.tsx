"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Loader2 } from "lucide-react";

import type { ActionState } from "@/lib/actions/types";

export function ActionButton({
  action,
  label,
  pendingLabel = "Traitement…",
  confirmMessage,
  className = "button button-outline button-sm"
}: {
  action: () => Promise<ActionState>;
  label: string;
  pendingLabel?: string;
  confirmMessage?: string;
  className?: string;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const router = useRouter();

  return (
    <span className="inline-action">
      <button
        type="button"
        className={className}
        disabled={pending}
        onClick={() => {
          if (confirmMessage && !window.confirm(confirmMessage)) return;
          setError("");
          startTransition(async () => {
            const result = await action();
            if (result.status === "error") {
              setError(result.message ?? "L’opération a échoué.");
              return;
            }
            router.refresh();
          });
        }}
      >
        {pending ? <Loader2 size={12} className="spin" aria-hidden="true" /> : null}
        {pending ? pendingLabel : label}
      </button>
      {error ? (
        <span className="inline-action-error" role="alert">
          <AlertTriangle size={11} aria-hidden="true" /> {error}
        </span>
      ) : null}
    </span>
  );
}
