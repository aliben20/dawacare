"use client";

import { useActionState } from "react";
import { AlertTriangle, KeyRound } from "lucide-react";

import { updatePasswordAction } from "@/lib/actions/auth";
import { idleState } from "@/lib/actions/types";
import type { Dictionary } from "@/lib/i18n/dictionary";

export function ResetForm({ t }: { t: Dictionary }) {
  const [state, formAction, pending] = useActionState(updatePasswordAction, idleState);

  return (
    <>
      <h2>{t.auth.resetTitle}</h2>
      <p>{t.auth.resetSubtitle}</p>
      {state.status === "error" ? (
        <div className="notice notice-error" role="alert" style={{ marginBottom: 14 }}>
          <AlertTriangle size={14} aria-hidden="true" />
          <div>{state.message ?? t.errors.generic}</div>
        </div>
      ) : null}
      {state.status === "success" ? (
        <div className="notice notice-success" role="status">
          {state.message}
        </div>
      ) : (
        <form action={formAction} className="auth-form">
          <div className="field">
            <label htmlFor="reset-password">{t.auth.newPassword}</label>
            <input
              id="reset-password"
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={12}
              maxLength={128}
              required
            />
            <small>{t.auth.reasonableUse}</small>
          </div>
          <div className="field">
            <label htmlFor="reset-confirm">{t.auth.password}</label>
            <input
              id="reset-confirm"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              minLength={12}
              maxLength={128}
              required
            />
          </div>
          <button type="submit" className="button button-dark" disabled={pending}>
            <KeyRound size={15} aria-hidden="true" />
            {pending ? t.common.saving : t.auth.updatePassword}
          </button>
        </form>
      )}
    </>
  );
}
