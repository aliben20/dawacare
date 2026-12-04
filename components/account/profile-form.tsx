"use client";

import { useActionState } from "react";

import { updateProfileAction } from "@/lib/actions/profile";
import { idleState } from "@/lib/actions/types";
import type { Dictionary } from "@/lib/i18n/dictionary";
import type { Profile } from "@/lib/types";

export function ProfileForm({ profile, t }: { profile: Profile | null; t: Dictionary }) {
  const [state, formAction, pending] = useActionState(updateProfileAction, idleState);

  return (
    <form action={formAction} className="admin-form">
      {state.status === "error" ? (
        <div className="notice notice-error" role="alert">
          {state.message ?? t.errors.generic}
        </div>
      ) : null}
      {state.status === "success" ? (
        <div className="notice notice-success" role="status">
          {state.message ?? t.account.profileSaved}
        </div>
      ) : null}
      <div className="form-grid">
        <div className="field">
          <label htmlFor="profile-name">{t.auth.fullName}</label>
          <input
            id="profile-name"
            name="fullName"
            defaultValue={profile?.full_name ?? ""}
            maxLength={120}
            autoComplete="name"
            required
          />
        </div>
        <div className="field">
          <label htmlFor="profile-phone">{t.auth.phone}</label>
          <input
            id="profile-phone"
            name="phone"
            type="tel"
            dir="ltr"
            defaultValue={profile?.phone ?? ""}
            maxLength={24}
            autoComplete="tel"
          />
        </div>
      </div>
      <div className="form-actions">
        <button type="submit" className="button button-dark button-sm" disabled={pending}>
          {pending ? t.common.saving : t.common.save}
        </button>
      </div>
    </form>
  );
}
