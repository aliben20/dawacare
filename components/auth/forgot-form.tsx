"use client";

import Link from "next/link";
import { useActionState } from "react";
import { AlertTriangle, Mail } from "lucide-react";

import { requestPasswordResetAction } from "@/lib/actions/auth";
import { idleState } from "@/lib/actions/types";
import type { Dictionary } from "@/lib/i18n/dictionary";

export function ForgotForm({ t }: { t: Dictionary }) {
  const [state, formAction, pending] = useActionState(requestPasswordResetAction, idleState);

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
        <div className="notice notice-success" role="status" style={{ marginBottom: 14 }}>
          {state.message ?? t.auth.resetSent}
        </div>
      ) : null}
      <form action={formAction} className="auth-form">
        <div className="field">
          <label htmlFor="forgot-email">{t.auth.email}</label>
          <input
            id="forgot-email"
            name="email"
            type="email"
            autoComplete="email"
            maxLength={254}
            required
          />
        </div>
        <button type="submit" className="button button-dark" disabled={pending}>
          <Mail size={15} aria-hidden="true" />
          {pending ? t.common.saving : t.auth.sendReset}
        </button>
      </form>
      <div className="auth-links">
        <Link href="/login">{t.auth.login}</Link>
      </div>
    </>
  );
}
