"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Menu, Search, X } from "lucide-react";
import { useEffect, useState } from "react";

import { LocaleSwitcher } from "@/components/store/locale-switcher";
import type { Dictionary } from "@/lib/i18n/dictionary";
import type { StorefrontCopy } from "@/lib/i18n/storefront";
import type { Locale, StorefrontCategory } from "@/lib/types";

function categoryName(category: StorefrontCategory, locale: Locale) {
  return locale === "ar"
    ? category.name_ar
    : locale === "en"
      ? category.name_en
      : category.name_fr;
}

export function MobileNav({
  t,
  copy,
  locale,
  isSignedIn,
  categories
}: {
  t: Dictionary;
  copy: StorefrontCopy;
  locale: Locale;
  isSignedIn: boolean;
  categories: StorefrontCategory[];
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <>
      <button
        type="button"
        className="mobile-nav-toggle"
        aria-expanded={open}
        aria-controls="mobile-navigation"
        aria-label={open ? copy.header.close : copy.header.menu}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>
      {open && (
        <div className="mobile-nav open" id="mobile-navigation">
          <form action="/shop" method="get" className="mobile-search" role="search">
            <Search size={16} aria-hidden="true" />
            <label className="sr-only" htmlFor="mobile-search-input">
              {t.common.search}
            </label>
            <input
              id="mobile-search-input"
              type="search"
              name="q"
              placeholder={copy.header.searchPlaceholder}
              maxLength={120}
            />
            <button type="submit">{t.common.search}</button>
          </form>

          <nav aria-label={copy.header.menu}>
            <Link href="/shop">
              <span>{copy.header.shop}</span>
              <ChevronRight size={15} aria-hidden="true" />
            </Link>
            {categories.map((category) => (
              <Link key={category.id} href={`/category/${category.slug}`}>
                <span>{categoryName(category, locale)}</span>
                <ChevronRight size={15} aria-hidden="true" />
              </Link>
            ))}
            <Link href="/delivery">
              <span>{copy.header.delivery}</span>
              <ChevronRight size={15} aria-hidden="true" />
            </Link>
            <Link href="/contact">
              <span>{copy.header.contact}</span>
              <ChevronRight size={15} aria-hidden="true" />
            </Link>
            <Link href={isSignedIn ? "/account" : "/login"}>
              <span>{isSignedIn ? t.account.title : t.nav.signIn}</span>
              <ChevronRight size={15} aria-hidden="true" />
            </Link>
          </nav>
          <div className="mobile-locale">
            <LocaleSwitcher current={locale} />
          </div>
        </div>
      )}
    </>
  );
}
