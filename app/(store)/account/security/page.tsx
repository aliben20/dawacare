import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";

import { PasswordForm } from "@/components/account/password-form";
import { getViewer } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/env";
import { getDictionary } from "@/lib/i18n/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Sécurité" };

export default async function AccountSecurityPage() {
  const { t } = await getDictionary();
  const viewer = await getViewer();

  let verifiedFactors = 0;
  if (isSupabaseConfigured && viewer.user) {
    try {
      const supabase = await createSupabaseServerClient();
      const { data } = await supabase.auth.mfa.listFactors();
      verifiedFactors = (data?.totp ?? []).filter(
        (factor) => factor.status === "verified"
      ).length;
    } catch {
      verifiedFactors = 0;
    }
  }

  return (
    <>
      <div className="account-heading">
        <div className="eyebrow">
          <span aria-hidden="true" /> {t.account.eyebrow}
        </div>
        <h1>{t.account.security}</h1>
        <p>{t.account.securityTitle}</p>
      </div>

      <section className="account-card" aria-labelledby="security-mfa-title">
        <h2 id="security-mfa-title">{t.account.mfaManage}</h2>
        <p className="small muted">{t.account.mfaManageBody}</p>
        <p>
          {verifiedFactors > 0 ? (
            <span className="badge badge-success">{t.auth.mfaEnabled}</span>
          ) : (
            <span className="badge">{t.account.mfaNotEnrolled}</span>
          )}
        </p>
        <Link
          href="/mfa/setup?next=/account/security"
          className="button button-outline button-sm"
        >
          <ShieldCheck size={14} aria-hidden="true" /> {t.account.manageMfa}
        </Link>
        {verifiedFactors > 0 ? (
          <p style={{ marginBottom: 0, marginTop: 12 }}>
            <Link href="/mfa?next=/account/security" className="text-link small">
              {t.auth.verify}
            </Link>
          </p>
        ) : null}
      </section>

      <section className="account-card" aria-labelledby="security-password-title">
        <h2 id="security-password-title">{t.account.passwordTitle}</h2>
        <PasswordForm t={t} />
      </section>
    </>
  );
}
