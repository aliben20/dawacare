import type { Metadata } from "next";

import { ProfileForm } from "@/components/account/profile-form";
import { getViewer } from "@/lib/auth/session";
import { getDictionary } from "@/lib/i18n/server";

export const metadata: Metadata = { title: "Mon profil" };

export default async function AccountProfilePage() {
  const { t } = await getDictionary();
  const viewer = await getViewer();

  return (
    <>
      <div className="account-heading">
        <div className="eyebrow">
          <span aria-hidden="true" /> {t.account.eyebrow}
        </div>
        <h1>{t.account.profile}</h1>
        <p>{t.account.profileTitle}</p>
      </div>

      <div className="account-card">
        <ProfileForm profile={viewer.profile} t={t} />
      </div>
      <div className="account-card">
        <h2>{t.auth.email}</h2>
        <p className="small muted">{viewer.user?.email}</p>
      </div>
    </>
  );
}
