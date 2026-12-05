"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Menu, Search, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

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
  const navigationId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.querySelector<HTMLElement>("input, a, button")?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
        return;
      }

      if (event.key !== "Tab" || !panelRef.current) return;
      const focusable = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div className="mobile-nav-root">
      <button
        ref={toggleRef}
        type="button"
        className="mobile-nav-toggle"
        aria-expanded={open}
        aria-controls={navigationId}
        aria-label={open ? copy.header.close : copy.header.menu}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
      </button>
      {open ? (
        <>
          <button
            type="button"
            className="mobile-nav-scrim"
            aria-label={copy.header.close}
            onClick={() => setOpen(false)}
          />
          <div
            ref={panelRef}
            className="mobile-nav open"
            id={navigationId}
            role="dialog"
            aria-modal="true"
            aria-label={copy.header.menu}
          >
            <div className="mobile-nav-heading">
              <strong>{copy.header.menu}</strong>
              <button
                type="button"
                className="mobile-nav-close"
                aria-label={copy.header.close}
                onClick={() => {
                  setOpen(false);
                  toggleRef.current?.focus();
                }}
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>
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
                <ChevronRight className="directional-icon" size={15} aria-hidden="true" />
              </Link>
              {categories.map((category) => (
                <Link key={category.id} href={`/category/${category.slug}`}>
                  <span>{categoryName(category, locale)}</span>
                  <ChevronRight className="directional-icon" size={15} aria-hidden="true" />
                </Link>
              ))}
              <Link href="/delivery">
                <span>{copy.header.delivery}</span>
                <ChevronRight className="directional-icon" size={15} aria-hidden="true" />
              </Link>
              <Link href="/contact">
                <span>{copy.header.contact}</span>
                <ChevronRight className="directional-icon" size={15} aria-hidden="true" />
              </Link>
              <Link href={isSignedIn ? "/account" : "/login"}>
                <span>{isSignedIn ? t.account.title : t.nav.signIn}</span>
                <ChevronRight className="directional-icon" size={15} aria-hidden="true" />
              </Link>
            </nav>
            <div className="mobile-locale">
              <LocaleSwitcher current={locale} />
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
