import { headers } from "next/headers";

import { CartProvider } from "@/components/cart/cart-provider";
import { MobileBottomNav } from "@/components/store/mobile-bottom-nav";
import { SiteFooter } from "@/components/store/site-footer";
import { SiteHeader } from "@/components/store/site-header";
import { StorefrontStructuredData } from "@/components/store/storefront-structured-data";
import { getViewer } from "@/lib/auth/session";
import { getDictionary } from "@/lib/i18n/server";
import { getStorefrontCopy } from "@/lib/i18n/storefront";
import {
  getPublicSettings,
  getStorefrontCategories,
  getWilayas
} from "@/lib/storefront/queries";

export default async function StoreLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const [{ locale, t }, viewer, settingsResult, categoriesResult, wilayasResult, headerStore] =
    await Promise.all([
      getDictionary(),
      getViewer(),
      getPublicSettings(),
      getStorefrontCategories(),
      getWilayas(),
      headers()
    ]);
  const copy = getStorefrontCopy(locale);
  const settings = settingsResult.settings;
  const categories = categoriesResult.status === "ok" ? categoriesResult.data : [];
  const wilayas = wilayasResult.status === "ok" ? wilayasResult.data : [];
  const nonce = headerStore.get("x-nonce") ?? undefined;

  return (
    <CartProvider>
      <StorefrontStructuredData settings={settings} nonce={nonce} />
      <div className="storefront">
        <a className="skip-link" href="#main-content">
          {locale === "ar"
            ? "تجاوز إلى المحتوى"
            : locale === "en"
              ? "Skip to content"
              : "Aller au contenu"}
        </a>
        <SiteHeader
          locale={locale}
          t={t}
          copy={copy}
          signedIn={Boolean(viewer.user)}
          isStaff={Boolean(viewer.staff?.is_active)}
          announcement={settings.announcements[locale]}
          categories={categories}
          wilayas={wilayas}
        />
        <main id="main-content">{children}</main>
        <SiteFooter
          t={t}
          copy={copy}
          locale={locale}
          settings={settings}
          categories={categories}
          preview={settingsResult.status === "unconfigured"}
        />
        <MobileBottomNav locale={locale} signedIn={Boolean(viewer.user)} />
      </div>
    </CartProvider>
  );
}
