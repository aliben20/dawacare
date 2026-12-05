import { siteUrl } from "@/lib/env";
import type { PublicSettings } from "@/lib/storefront/queries";

function safeJson(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export function StorefrontStructuredData({
  settings,
  nonce
}: {
  settings: PublicSettings;
  nonce?: string;
}) {
  const contactPoint = settings.supportPhone
    ? {
        "@type": "ContactPoint",
        telephone: settings.supportPhone,
        contactType: "customer support",
        areaServed: "DZ",
        availableLanguage: ["French", "Arabic", "English"]
      }
    : undefined;

  const data = {
    "@context": "https://schema.org",
    "@type": "OnlineStore",
    name: settings.storeName || "DAWACARE",
    alternateName: "DAWACARE Pharmacie en ligne",
    url: siteUrl,
    areaServed: {
      "@type": "Country",
      name: "Algeria"
    },
    knowsLanguage: ["fr-DZ", "ar-DZ", "en-DZ"],
    contactPoint,
    email: settings.supportEmail || undefined,
    sameAs: settings.whatsapp
      ? [`https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, "")}`]
      : undefined
  };

  return (
    <script
      nonce={nonce}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJson(data) }}
    />
  );
}
