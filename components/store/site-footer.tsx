import Link from "next/link";
import {
  HeartPulse,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Truck
} from "lucide-react";

import type { Dictionary } from "@/lib/i18n/dictionary";
import type { StorefrontCopy } from "@/lib/i18n/storefront";
import type { PublicSettings } from "@/lib/storefront/queries";
import type { Locale, StorefrontCategory } from "@/lib/types";

function categoryName(category: StorefrontCategory, locale: Locale) {
  return locale === "ar"
    ? category.name_ar
    : locale === "en"
      ? category.name_en
      : category.name_fr;
}

export function SiteFooter({
  t,
  copy,
  locale,
  settings,
  categories,
  preview
}: {
  t: Dictionary;
  copy: StorefrontCopy;
  locale: Locale;
  settings: PublicSettings;
  categories: StorefrontCategory[];
  preview: boolean;
}) {
  const whatsappDigits = settings.whatsapp.replace(/[^0-9]/g, "");
  const hasContact = Boolean(
    settings.supportPhone || settings.supportEmail || whatsappDigits
  );

  return (
    <footer className="store-footer" id="contact">
      <div className="footer-top">
        <div className="footer-brand">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true">
              <HeartPulse size={21} strokeWidth={1.6} />
            </span>
            <span>
              DAWA<span className="brand-gold">CARE</span>
              <small>PHARMACIE EN LIGNE</small>
            </span>
          </div>
          <p>{t.footer.tagline}</p>
          <p className="footer-legal">{t.footer.legal}</p>
          {preview ? <span className="demo-badge">{copy.pages.deliveryPreviewNote}</span> : null}
          <div className="footer-trust">
            <span>
              <Truck size={14} aria-hidden="true" /> {copy.footer.payment}
            </span>
            <span>
              <ShieldCheck size={14} aria-hidden="true" /> {t.home.trust1Title}
            </span>
          </div>
        </div>

        <div>
          <b>{copy.footer.shopTitle}</b>
          <Link href="/shop">{copy.footer.allProducts}</Link>
          <Link href="/shop?sort=newest">{copy.footer.newArrivals}</Link>
          {categories.slice(0, 4).map((category) => (
            <Link key={category.id} href={`/category/${category.slug}`}>
              {categoryName(category, locale)}
            </Link>
          ))}
          <Link href="/cart">{t.nav.cart}</Link>
        </div>

        <div>
          <b>{copy.footer.helpTitle}</b>
          <Link href="/delivery">{t.footer.delivery}</Link>
          <Link href="/#faq">{copy.footer.faq}</Link>
          <Link href="/contact">{t.footer.contact}</Link>
          <Link href="/legal">{t.footer.legal}</Link>
          <Link href="/legal#retours">{copy.footer.regulatory}</Link>
        </div>

        <div>
          <b>{copy.footer.companyTitle}</b>
          <Link href="/#engagements">{copy.footer.about}</Link>
          <Link href="/legal#confidentialite">{copy.footer.privacy}</Link>
          <Link href="/legal#conditions">{copy.footer.terms}</Link>
          <Link href="/legal#ordonnance">{copy.footer.regulatory}</Link>
        </div>

        <div className="footer-contact">
          <b>{copy.footer.contactTitle}</b>
          {settings.supportPhone ? (
            <a href={`tel:${settings.supportPhone.replace(/[^0-9+]/g, "")}`} dir="ltr">
              <Phone size={14} aria-hidden="true" /> {settings.supportPhone}
            </a>
          ) : null}
          {settings.supportEmail ? (
            <a href={`mailto:${settings.supportEmail}`}>
              <Mail size={14} aria-hidden="true" /> {settings.supportEmail}
            </a>
          ) : null}
          {whatsappDigits ? (
            <a
              href={`https://wa.me/${whatsappDigits}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle size={14} aria-hidden="true" /> WhatsApp
            </a>
          ) : null}
          {!hasContact ? (
            <span className="footer-contact-empty">
              <MapPin size={14} aria-hidden="true" /> {copy.pages.contactUnavailable}
            </span>
          ) : null}
          <span className="footer-hours">{copy.pages.contactHoursValue}</span>
        </div>
      </div>

      <div className="footer-bottom">
        <span>
          © {new Date().getFullYear()} {settings.storeName}. {copy.footer.rights}
        </span>
        <span>{copy.footer.prices}</span>
      </div>
    </footer>
  );
}
