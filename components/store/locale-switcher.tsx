"use client";

import { usePathname } from "next/navigation";

import { localeNames, localeShort, locales } from "@/lib/i18n/config";
import type { Locale } from "@/lib/types";

export function LocaleSwitcher({ current }: { current: Locale }) {
  const pathname = usePathname() || "/";

  return (
    <div className="language-switcher" aria-label="Langue / اللغة / Language">
      {locales.map((locale) => (
        <a
          key={locale}
          href={`/api/locale?lang=${locale}&next=${encodeURIComponent(pathname)}`}
          aria-current={locale === current ? "true" : undefined}
          title={localeNames[locale]}
          lang={locale}
        >
          {localeShort[locale]}
        </a>
      ))}
    </div>
  );
}
