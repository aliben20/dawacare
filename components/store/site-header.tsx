import Link from "next/link";
import { Headset, Search, UserRound } from "lucide-react";

import { Brand } from "@/components/store/brand";
import { CartCount } from "@/components/store/cart-count";
import { LocaleSwitcher } from "@/components/store/locale-switcher";
import { LocationPicker } from "@/components/store/location-picker";
import { MegaMenu } from "@/components/store/mega-menu";
import { MobileNav } from "@/components/store/mobile-nav";
import type { Dictionary } from "@/lib/i18n/dictionary";
import type { StorefrontCopy } from "@/lib/i18n/storefront";
import type { Locale, StorefrontCategory, Wilaya } from "@/lib/types";

function categoryName(category: StorefrontCategory, locale: Locale) {
  return locale === "ar"
    ? category.name_ar
    : locale === "en"
      ? category.name_en
      : category.name_fr;
}

export function SiteHeader({
  locale,
  t,
  copy,
  signedIn,
  isStaff,
  announcement,
  categories,
  wilayas
}: {
  locale: Locale;
  t: Dictionary;
  copy: StorefrontCopy;
  signedIn: boolean;
  isStaff: boolean;
  announcement: string;
  categories: StorefrontCategory[];
  wilayas: Wilaya[];
}) {
  return (
    <>
      <div className="announcement">
        <div className="announcement-inner">
          <span className="announcement-dot" aria-hidden="true" />
          <p>{announcement || t.home.announcement}</p>
          {t.home.announcementSecondary ? (
            <span className="announcement-secondary">{t.home.announcementSecondary}</span>
          ) : null}
        </div>
      </div>

      <header className="store-header">
        <div className="header-main">
          <div className="header-main-inner">
            <MobileNav
              t={t}
              copy={copy}
              locale={locale}
              isSignedIn={signedIn}
              categories={categories}
            />
            <Brand />

            <LocationPicker wilayas={wilayas} locale={locale} copy={copy} />

            <form className="header-search" action="/shop" method="get" role="search">
              <label className="sr-only" htmlFor="header-search-category">
                {copy.header.allCategories}
              </label>
              <select
                id="header-search-category"
                name="category"
                defaultValue=""
                className="header-search-scope"
              >
                <option value="">{copy.header.allCategories}</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.slug}>
                    {categoryName(category, locale)}
                  </option>
                ))}
              </select>
              <span className="header-search-divider" aria-hidden="true" />
              <Search size={17} className="header-search-icon" aria-hidden="true" />
              <label className="sr-only" htmlFor="header-search-input">
                {t.common.search}
              </label>
              <input
                id="header-search-input"
                type="search"
                name="q"
                placeholder={copy.header.searchPlaceholder}
                maxLength={120}
                autoComplete="off"
              />
              <button type="submit" className="header-search-submit">
                <Search size={15} aria-hidden="true" />
                <span>{t.common.search}</span>
              </button>
            </form>

            <div className="header-actions">
              <div className="header-locale">
                <LocaleSwitcher current={locale} />
              </div>
              {isStaff ? (
                <Link href="/admin" className="header-staff">
                  {t.nav.admin}
                </Link>
              ) : null}
              <Link
                href={signedIn ? "/account" : "/login"}
                className="header-action"
                aria-label={signedIn ? copy.header.account : t.nav.signIn}
              >
                <UserRound size={19} aria-hidden="true" />
                <span>
                  <small>{signedIn ? t.account.welcome : copy.header.account}</small>
                  <b>{signedIn ? t.account.title : t.nav.signIn}</b>
                </span>
              </Link>
              <CartCount label={copy.header.cart} />
            </div>
          </div>
        </div>

        <div className="header-subnav">
          <div className="header-subnav-inner">
            <MegaMenu categories={categories} locale={locale} copy={copy} />
            <nav className="header-links" aria-label={copy.header.categories}>
              <Link href="/shop">{copy.header.shop}</Link>
              <Link href="/shop?sort=newest">{copy.mega.newArrivals}</Link>
              <Link href="/delivery">{copy.header.delivery}</Link>
              <Link href="/#engagements">{copy.header.commitments}</Link>
              <Link href="/contact">{copy.header.contact}</Link>
            </nav>
            <Link href="/contact" className="header-help">
              <Headset size={17} aria-hidden="true" />
              <span>
                <small>{copy.header.help}</small>
                <b>{copy.header.call}</b>
              </span>
            </Link>
          </div>
        </div>
      </header>
    </>
  );
}
