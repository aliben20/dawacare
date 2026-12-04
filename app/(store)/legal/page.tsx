import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, FileText, ShieldCheck } from "lucide-react";

import { getDictionary } from "@/lib/i18n/server";
import { getStorefrontCopy } from "@/lib/i18n/storefront";

export const metadata: Metadata = {
  title: "Informations légales",
  description:
    "Conditions de commande, confidentialité, médicaments sur ordonnance et retours chez DAWACARE."
};

export default async function LegalPage() {
  const { locale, t } = await getDictionary();
  const copy = getStorefrontCopy(locale);
  const sections = [
    {
      id: "ordonnance",
      title: copy.pages.legalPrescriptionTitle,
      body: copy.pages.legalPrescriptionBody
    },
    {
      id: "confidentialite",
      title: copy.pages.legalPrivacyTitle,
      body: copy.pages.legalPrivacyBody
    },
    {
      id: "conditions",
      title: copy.pages.legalTermsTitle,
      body: copy.pages.legalTermsBody
    },
    {
      id: "retours",
      title: copy.pages.legalReturnsTitle,
      body: copy.pages.legalReturnsBody
    }
  ];

  return (
    <div className="legal-page">
      <div className="page-intro">
        <div className="eyebrow">
          <span aria-hidden="true" /> {copy.footer.regulatory}
        </div>
        <h1>{copy.pages.legalTitle}</h1>
        <p>{copy.pages.legalBody}</p>
      </div>

      <div className="store-container legal-layout">
        <aside className="legal-nav" aria-label={copy.pages.legalTitle}>
          <span className="legal-nav-icon" aria-hidden="true">
            <FileText size={20} />
          </span>
          <b>{copy.pages.legalTitle}</b>
          <nav>
            {sections.map((section) => (
              <a key={section.id} href={`#${section.id}`}>
                {section.title}
              </a>
            ))}
            <Link href="/contact">{copy.pages.legalContactCta}</Link>
          </nav>
        </aside>

        <div className="legal-content">
          {sections.map((section) => (
            <section key={section.id} id={section.id} aria-labelledby={`${section.id}-title`}>
              <h2 id={`${section.id}-title`}>{section.title}</h2>
              <p>{section.body}</p>
            </section>
          ))}

          <div className="legal-contact">
            <ShieldCheck size={22} aria-hidden="true" />
            <div>
              <b>{copy.pages.contactTitle}</b>
              <p>{copy.pages.contactBody}</p>
            </div>
            <Link href="/contact" className="button button-outline">
              {copy.pages.legalContactCta} <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          <p className="legal-footnote">{t.footer.legal}</p>
        </div>
      </div>
    </div>
  );
}
