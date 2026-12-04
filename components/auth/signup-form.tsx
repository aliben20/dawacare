"use client";

import Link from "next/link";
import { useActionState, useEffect } from "react";
import { AlertTriangle, CheckCircle2, UserPlus } from "lucide-react";

import { signupAction } from "@/lib/actions/auth";
import { idleState } from "@/lib/actions/types";
import type { Dictionary } from "@/lib/i18n/dictionary";

export function SignupForm({ t }: { t: Dictionary }) {
  const [state, formAction, pending] = useActionState(signupAction, idleState);

  useEffect(() => {
    if (state.status === "success" && state.redirectTo) {
      window.location.assign(state.redirectTo);
    }
  }, [state]);

  if (state.status === "success" && !state.redirectTo) {
    return (
      <div className="notice notice-success" role="status">
        <CheckCircle2 size={17} aria-hidden="true" />
        <div>
          <strong>{t.auth.checkEmail}</strong>
          <Link href="/login" className="text-link" style={{ marginTop: 8 }}>
            {t.auth.login}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <h2>{t.auth.signupTitle}</h2>
      <p>{t.auth.signupSubtitle}</p>
      {state.status === "error" ? (
        <div className="notice notice-error" role="alert" style={{ marginBottom: 14 }}>
          <AlertTriangle size={14} aria-hidden="true" />
          <div>{state.message ?? t.errors.generic}</div>
        </div>
      ) : null}
      <form action={formAction} className="auth-form">
        <div className="field">
          <label htmlFor="signup-name">{t.auth.fullName}</label>
          <input
            id="signup-name"
            name="fullName"
            autoComplete="name"
            maxLength={120}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="signup-email">{t.auth.email}</label>
          <input
            id="signup-email"
            name="email"
            type="email"
            autoComplete="email"
            maxLength={254}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="signup-phone">{t.auth.phone}</label>
          <input
            id="signup-phone"
            name="phone"
            type="tel"
            dir="ltr"
            autoComplete="tel"
            maxLength={24}
          />
        </div>
        <div className="field">
          <label htmlFor="signup-password">{t.auth.password}</label>
          <input
            id="signup-password"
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
          <label htmlFor="signup-confirm">{t.auth.password}</label>
          <input
            id="signup-confirm"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            minLength={12}
            maxLength={128}
            required
          />
        </div>
        <button type="submit" className="button button-dark" disabled={pending}>
          <UserPlus size={15} aria-hidden="true" />
          {pending ? t.common.saving : t.auth.signup}
        </button>
      </form>
      <div className="auth-links">
        <span>
          {t.auth.haveAccount} <Link href="/login">{t.auth.login}</Link>
        </span>
      </div>
    </>
  );
}
