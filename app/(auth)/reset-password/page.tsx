import type { Metadata } from "next";
import Link from "next/link";

import { ResetForm } from "@/components/auth/reset-form";
import { getViewer } from "@/lib/auth/session";
import { getDictionary } from "@/lib/i18n/server";

export const metadata: Metadata = { title: "Réinitialiser le mot de passe" };

export default async function ResetPasswordPage() {
  const { t } = await getDictionary();
  const viewer = await getViewer();

  if (!viewer.user) {
    return (
      <>
        <h2>{t.auth.resetTitle}</h2>
        <p>{t.errors.session_expired}</p>
        <div className="auth-links">
          <Link href="/forgot-password">{t.auth.forgot}</Link>
          <Link href="/login">{t.auth.login}</Link>
        </div>
      </>
    );
  }

  return <ResetForm t={t} />;
}
