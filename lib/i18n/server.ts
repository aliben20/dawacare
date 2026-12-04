import "server-only";

import { cookies } from "next/headers";

import { dictionaries } from "@/lib/i18n/dictionary";
import { localeCookieName, normalizeLocale } from "@/lib/i18n/config";
import type { Locale } from "@/lib/types";

export async function getLocale(): Promise<Locale> {
  const store = await cookies();
  return normalizeLocale(store.get(localeCookieName)?.value);
}

export async function getDictionary() {
  const locale = await getLocale();
  return { locale, t: dictionaries[locale] };
}
