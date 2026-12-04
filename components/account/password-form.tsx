"use client";

import { useActionState } from "react";

import { changePasswordAction } from "@/lib/actions/profile";
import { idleState } from "@/lib/actions/types";
import type { Dictionary } from "@/lib/i18n/dictionary";

export function PasswordForm({ t }: { t: Dictionary }) {
  const [state, formAction, pending] = useActionState(changePasswordAction, idleState);

  return (
    <form action={formAction} className="admin-form">
      {state.status === "error" ? (
        <div className="notice notice-error" role="alert">
          {state.message ?? t.errors.generic}
        </div>
      ) : null}
      {state.status === "success" ? (
        <div className="notice notice-success" role="status">
          {state.message ?? t.auth.passwordUpdated}
        </div>
      ) : null}
      <div className="form-grid">
        <div className="field span-2">
          <label htmlFor="current-password">{t.account.currentPassword}</label>
          <input
            id="current-password"
            name="currentPassword"
            type="password"
            autoComplete="current-password"
            maxLength={128}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="new-password">{t.account.newPassword}</label>
          <input
            id="new-password"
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
          <label htmlFor="confirm-new-password">{t.auth.password}</label>
          <input
            id="confirm-new-password"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            minLength={12}
            maxLength={128}
            required
          />
        </div>
      </div>
      <div className="form-actions">
        <button type="submit" className="button button-dark button-sm" disabled={pending}>
          {pending ? t.common.saving : t.account.updatePassword}
        </button>
      </div>
    </form>
  );
}
