import Link from "next/link";
import {
  BadgePercent,
  Heart,
  HelpCircle,
  Home,
  Info,
  Phone,
  Search,
  Sparkles,
  Store,
  Truck,
  UserRound
} from "lucide-react";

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

const topCopy: Record<
  Locale,
  { delivery: string; preview: string; priority: string; help: string; track: string; about: string }
> = {
  fr: {
    delivery: "Livraison offerte en Algérie dès 3000 DA",
    preview: "Aperçu local · catalogue de démonstration",
    priority: "Votre santé, notre priorité",
    help: "Aide",
    track: "Suivre ma commande",
    about: "À propos"
  },
  ar: {
    delivery: "توصيل مجاني عبر الجزائر للطلبات فوق 3000 دج",
    preview: "معاينة محلية · كتالوج تجريبي",
    priority: "صحتكم، أولويتنا",
    help: "مساعدة",
    track: "تتبع الطلب",
    about: "من نحن"
  },
  en: {
    delivery: "Free delivery across Algeria for orders over 3000 DA",
    preview: "Local preview · demonstration catalogue",
    priority: "Your health, our priority",
    help: "Help",
    track: "Track Order",
    about: "About Us"
  }
};

const navCopy: Record<Locale, { offers: string }> = {
  fr: { offers: "Offres" },
  ar: { offers: "العروض" },
  en: { offers: "Offers" }
};

export function SiteHeader({
  locale,
  t,
  copy,
  signedIn,
  isStaff,
  announcement,
  preview,
  categories,
  wilayas
}: {
  locale: Locale;
  t: Dictionary;
  copy: StorefrontCopy;
  signedIn: boolean;
  isStaff: boolean;
  announcement: string;
  preview: boolean;
  categories: StorefrontCategory[];
  wilayas: Wilaya[];
}) {
  const utility = topCopy[locale];
  const nav = navCopy[locale];

  return (
    <>
      <div className="announcement">
        <div className="announcement-inner dc-announcement-grid">
          <p className="dc-announcement-delivery">
            {preview ? <Info size={14} aria-hidden="true" /> : <Truck size={14} aria-hidden="true" />}
            <span>{preview ? utility.preview : utility.delivery}</span>
          </p>
          <p className="dc-announcement-priority">
            <Heart size={13} fill="currentColor" aria-hidden="true" />
            <span>{preview ? utility.priority : announcement || utility.priority}</span>
          </p>
          <nav className="dc-utility-links" aria-label={utility.help}>
            <Link href="/contact">{utility.help}</Link>
            <Link href="/account">{utility.track}</Link>
            <Link href="/contact">{copy.header.contact}</Link>
          </nav>
        </div>
      </div>

      <header className="store-header dc-store-header">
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

            <LocationPicker wilayas={wilayas} locale={locale} copy={copy} preview={preview} />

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
                <UserRound size={21} aria-hidden="true" />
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
              <Link href="/shop"><Home size={15} aria-hidden="true" />{copy.header.shop}</Link>
              <Link href="/shop?sort=newest"><Sparkles size={15} aria-hidden="true" />{copy.mega.newArrivals}</Link>
              <Link href="/shop?featured=true"><BadgePercent size={15} aria-hidden="true" />{nav.offers}</Link>
              <Link href="/#engagements"><Store size={15} aria-hidden="true" />{copy.header.commitments}</Link>
              <Link href="/about"><Info size={15} aria-hidden="true" />{utility.about}</Link>
              <Link href="/contact"><Phone size={15} aria-hidden="true" />{copy.header.contact}</Link>
            </nav>
            <Link href="/contact" className="header-help">
              <HelpCircle size={16} aria-hidden="true" />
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
