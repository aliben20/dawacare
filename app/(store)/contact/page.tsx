import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Stethoscope
} from "lucide-react";

import { getDictionary } from "@/lib/i18n/server";
import { getStorefrontCopy } from "@/lib/i18n/storefront";
import { getPublicSettings } from "@/lib/storefront/queries";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contactez l’équipe DAWACARE pour une question sur un produit, une commande ou une livraison."
};

export default async function ContactPage() {
  const { locale, t } = await getDictionary();
  const copy = getStorefrontCopy(locale);
  const settingsResult = await getPublicSettings();
  const settings = settingsResult.settings;
  const preview = settingsResult.status === "unconfigured";
  const whatsappDigits = settings.whatsapp.replace(/[^0-9]/g, "");
  const phoneDigits = settings.supportPhone.replace(/[^0-9+]/g, "");
  const hasContact = Boolean(settings.supportPhone || settings.supportEmail || whatsappDigits);

  return (
    <div className="contact-page">
      <div className="page-intro">
        <div className="eyebrow">
          <span aria-hidden="true" /> {t.footer.contact}
        </div>
        <h1>{copy.pages.contactTitle}</h1>
        <p>{copy.pages.contactBody}</p>
      </div>

      <div className="store-container">
        <div className="contact-grid">
          <section className="contact-card" aria-labelledby="contact-direct-title">
            <span className="contact-card-icon" aria-hidden="true">
              <Stethoscope size={22} />
            </span>
            <h2 id="contact-direct-title">{copy.pages.contactTitle}</h2>
            {hasContact ? (
              <ul className="contact-list">
                {settings.supportPhone ? (
                  <li>
                    <Phone size={16} aria-hidden="true" />
                    <span>
                      <small>{copy.pages.contactPhone}</small>
                      <a href={`tel:${phoneDigits}`} dir="ltr">
                        {settings.supportPhone}
                      </a>
                    </span>
                  </li>
                ) : null}
                {settings.supportEmail ? (
                  <li>
                    <Mail size={16} aria-hidden="true" />
                    <span>
                      <small>{copy.pages.contactEmail}</small>
                      <a href={`mailto:${settings.supportEmail}`}>{settings.supportEmail}</a>
                    </span>
                  </li>
                ) : null}
                {whatsappDigits ? (
                  <li>
                    <MessageCircle size={16} aria-hidden="true" />
                    <span>
                      <small>{copy.pages.contactWhatsapp}</small>
                      <a
                        href={`https://wa.me/${whatsappDigits}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {copy.pages.contactWhatsappCta}
                      </a>
                    </span>
                  </li>
                ) : null}
              </ul>
            ) : (
              <p className="contact-empty">{copy.pages.contactUnavailable}</p>
            )}
            {preview && hasContact ? (
              <p className="contact-preview-note">{copy.pages.contactPreviewNote}</p>
            ) : null}
          </section>

          <section className="contact-card" aria-labelledby="contact-hours-title">
            <span className="contact-card-icon" aria-hidden="true">
              <Clock size={22} />
            </span>
            <h2 id="contact-hours-title">{copy.pages.contactHours}</h2>
            <p className="contact-hours-value">{copy.pages.contactHoursValue}</p>
            <div className="contact-address">
              <MapPin size={16} aria-hidden="true" />
              <span>
                <small>{copy.pages.contactAddress}</small>
                <b>{copy.pages.contactAddressValue}</b>
              </span>
            </div>
          </section>

          <aside className="contact-note-card">
            <ShieldCheck size={22} aria-hidden="true" />
            <h2>{t.home.trust1Title}</h2>
            <p>{copy.pages.contactNotice}</p>
            <ul>
              <li>{copy.home.heroPoint1}</li>
              <li>{copy.home.heroPoint2}</li>
              <li>{copy.home.heroPoint3}</li>
            </ul>
            <Link href="/shop" className="button button-dark">
              {copy.home.heroCta} <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </aside>
        </div>

        <section className="contact-faq" aria-labelledby="contact-faq-title">
          <div>
            <div className="eyebrow">{copy.home.faqEyebrow}</div>
            <h2 id="contact-faq-title">{copy.home.faqTitle}</h2>
            <p>{copy.home.faqBody}</p>
          </div>
          <div className="faq-list">
            {[
              [copy.home.faq1Q, copy.home.faq1A],
              [copy.home.faq2Q, copy.home.faq2A],
              [copy.home.faq3Q, copy.home.faq3A],
              [copy.home.faq4Q, copy.home.faq4A]
            ].map(([question, answer]) => (
              <details key={question}>
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
