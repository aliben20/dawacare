import type { Locale } from "@/lib/types";

export const locales: Locale[] = ["fr", "ar", "en"];
export const defaultLocale: Locale = "fr";
export const localeCookieName = "dc_locale";

export const localeNames: Record<Locale, string> = {
  fr: "Français",
  ar: "العربية",
  en: "English"
};

export const localeShort: Record<Locale, string> = {
  fr: "FR",
  ar: "AR",
  en: "EN"
};

export function isRtl(locale: Locale): boolean {
  return locale === "ar";
}

export function normalizeLocale(value: string | null | undefined): Locale {
  return value === "ar" || value === "en" || value === "fr" ? value : defaultLocale;
}
