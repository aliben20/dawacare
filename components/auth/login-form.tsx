"use client";

import Link from "next/link";
import { useActionState, useEffect } from "react";
import { AlertTriangle, LogIn } from "lucide-react";

import { demoSignInAction, loginAction } from "@/lib/actions/auth";
import { idleState } from "@/lib/actions/types";
import type { Dictionary } from "@/lib/i18n/dictionary";

export function LoginForm({
  t,
  next,
  initialError,
  demoAvailable = false
}: {
  t: Dictionary;
  next?: string;
  initialError?: string;
  demoAvailable?: boolean;
}) {
  const [state, formAction, pending] = useActionState(loginAction, idleState);

  useEffect(() => {
    if (state.status === "success" && state.redirectTo) {
      window.location.assign(state.redirectTo);
    }
  }, [state]);

  return (
    <>
      <h2>{t.auth.loginTitle}</h2>
      <p>{t.auth.loginSubtitle}</p>
      {initialError ? (
        <div className="notice notice-error" role="alert" style={{ marginBottom: 14 }}>
          <AlertTriangle size={14} aria-hidden="true" />
          <div>{initialError}</div>
        </div>
      ) : null}
      {state.status === "error" ? (
        <div className="notice notice-error" role="alert" style={{ marginBottom: 14 }}>
          <AlertTriangle size={14} aria-hidden="true" />
          <div>{state.message ?? t.errors.invalid_credentials}</div>
        </div>
      ) : null}
      <form action={formAction} className="auth-form">
        {next ? <input type="hidden" name="next" value={next} /> : null}
        <div className="field">
          <label htmlFor="login-email">{t.auth.email}</label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            maxLength={254}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="login-password">{t.auth.password}</label>
          <input
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            maxLength={128}
            required
          />
        </div>
        <button type="submit" className="button button-dark" disabled={pending}>
          <LogIn size={15} aria-hidden="true" />
          {pending ? t.auth.signingIn : t.auth.login}
        </button>
      </form>
      <div className="auth-links">
        <Link href="/forgot-password">{t.auth.forgot}</Link>
        <span>
          {t.auth.noAccount} <Link href="/signup">{t.auth.signup}</Link>
        </span>
      </div>
      {demoAvailable ? (
        <div className="demo-divider">
          <form action={demoSignInAction}>
            <button type="submit" className="button button-outline">
              {t.demo.signIn}
            </button>
            <p className="small muted" style={{ margin: "8px 0 0" }}>
              {t.demo.signInNote}
            </p>
          </form>
        </div>
      ) : null}
    </>
  );
}
