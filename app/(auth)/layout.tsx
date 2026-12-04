import { Brand } from "@/components/store/brand";
import { getDictionary } from "@/lib/i18n/server";

export default async function AuthLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const { t } = await getDictionary();

  return (
    <div className="auth-shell">
      <aside className="auth-side">
        <Brand />
        <div className="auth-side-content">
          <div className="eyebrow">
            <span aria-hidden="true" /> {t.home.heroEyebrow}
          </div>
          <h1>
            {t.home.heroTitle}
            <br />
            <em>{t.home.heroAccent}</em>
          </h1>
          <p>{t.home.heroBody}</p>
        </div>
        <p className="small muted">{t.home.heroNote}</p>
        <div className="auth-orbit" aria-hidden="true" />
      </aside>
      <div className="auth-main">
        <div className="auth-card">
          <Brand />
          {children}
          <p className="auth-footer-note">{t.footer.legal}</p>
        </div>
      </div>
    </div>
  );
}
