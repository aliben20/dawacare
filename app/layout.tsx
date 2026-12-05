import type { Metadata, Viewport } from "next";

import "./globals.css";
import "./app.css";
import "./storefront-enhancements.css";
import "./storefront-background.css";
import "./reference-homepage.css";
import "./about-page.css";
import "./dawacare-artwork.css";

import { siteUrl } from "@/lib/env";
import { isRtl } from "@/lib/i18n/config";
import { getLocale } from "@/lib/i18n/server";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "DAWACARE — Votre santé, notre priorité",
    template: "%s · DAWACARE"
  },
  description:
    "DAWACARE, pharmacie en ligne en Algérie. Parapharmacie, santé et bien-être, avec confirmation de chaque commande par notre équipe.",
  applicationName: "DAWACARE",
  category: "health",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "fr_DZ",
    siteName: "DAWACARE",
    title: "DAWACARE — Votre santé, notre priorité",
    description:
      "Produits de santé, bien-être et parapharmacie disponibles en ligne en Algérie.",
    url: "/"
  },
  twitter: {
    card: "summary_large_image",
    title: "DAWACARE — Votre santé, notre priorité",
    description:
      "Produits de santé, bien-être et parapharmacie disponibles en ligne en Algérie."
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1
    }
  }
};

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#064b38",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5
};

export default async function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();

  return (
    <html lang={locale} dir={isRtl(locale) ? "rtl" : "ltr"}>
      <body>{children}</body>
    </html>
  );
}
