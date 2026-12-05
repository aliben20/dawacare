import type { Metadata, Viewport } from "next";

import "./globals.css";
import "./app.css";
import "./storefront-enhancements.css";

import { isRtl } from "@/lib/i18n/config";
import { getLocale } from "@/lib/i18n/server";

export const metadata: Metadata = {
  title: {
    default: "DAWACARE — Votre santé, notre priorité",
    template: "%s · DAWACARE"
  },
  description:
    "DAWACARE, pharmacie en ligne en Algérie. Parapharmacie, santé et bien-être, avec confirmation de chaque commande par notre équipe.",
  robots: { index: true, follow: true }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#064b38"
};

export default async function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  const locale = await getLocale();

  return (
    <html lang={locale} dir={isRtl(locale) ? "rtl" : "ltr"}>
      <body>{children}</body>
    </html>
  );
}
