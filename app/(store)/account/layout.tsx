import { redirect } from "next/navigation";

import { AccountNav } from "@/components/account/account-nav";
import { signOutAction } from "@/lib/actions/auth";
import { getViewer } from "@/lib/auth/session";
import { hasDemoSession } from "@/lib/demo/session";
import { isSupabaseConfigured } from "@/lib/env";
import { getDictionary } from "@/lib/i18n/server";
import { initials } from "@/lib/format";

export default async function AccountLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const { t } = await getDictionary();
  const viewer = await getViewer();

  if (!isSupabaseConfigured && !(await hasDemoSession())) {
    return (
      <div className="store-container">
        <div className="empty-page">
          <h1>{t.account.title}</h1>
          <p>{t.shop.unavailableBody}</p>
        </div>
      </div>
    );
  }

  if (!viewer.user) redirect("/login?next=%2Faccount");

  return (
    <div className="store-container">
      <div className="account-shell">
        <aside className="account-sidebar">
          <div className="account-identity">
            <b>{viewer.profile?.full_name || t.account.welcome}</b>
            <span>{viewer.user.email}</span>
            <span className="badge" style={{ marginTop: 9 }}>
              {initials(viewer.profile?.full_name)}
            </span>
            {!isSupabaseConfigured ? (
              <span className="demo-badge">{t.demo.badge}</span>
            ) : null}
          </div>
          <AccountNav t={t} />
          <form action={signOutAction} style={{ marginTop: 14 }}>
            <button type="submit" className="text-link small muted">
              {t.nav.signOut}
            </button>
          </form>
        </aside>
        <div className="account-main">{children}</div>
      </div>
    </div>
  );
}
