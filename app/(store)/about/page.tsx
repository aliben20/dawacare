import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  HeartHandshake,
  Headphones,
  ShieldCheck,
  Truck
} from "lucide-react";

import { getDictionary } from "@/lib/i18n/server";
import type { Locale } from "@/lib/types";

export const metadata: Metadata = {
  title: "À propos",
  description:
    "Découvrez la mission de DAWACARE : rendre les produits de santé et de bien-être plus accessibles partout en Algérie."
};

const aboutCopy: Record<
  Locale,
  {
    eyebrow: string;
    title: string;
    intro: string;
    missionTitle: string;
    missionBody: string;
    valuesTitle: string;
    authenticTitle: string;
    authenticBody: string;
    deliveryTitle: string;
    deliveryBody: string;
    supportTitle: string;
    supportBody: string;
    responsibleTitle: string;
    responsibleBody: string;
    promiseTitle: string;
    promiseBody: string;
    shop: string;
    contact: string;
  }
> = {
  fr: {
    eyebrow: "À PROPOS DE DAWACARE",
    title: "La santé en ligne, avec plus de confiance.",
    intro:
      "DAWACARE rapproche les produits de santé, de bien-être et de parapharmacie des familles en Algérie, avec une expérience simple, claire et attentive.",
    missionTitle: "Notre mission",
    missionBody:
      "Faciliter l'accès à une sélection de produits authentiques, afficher des informations utiles sans promesses trompeuses et accompagner chaque commande jusqu'à sa livraison.",
    valuesTitle: "Ce qui guide notre service",
    authenticTitle: "Produits authentiques",
    authenticBody:
      "Le catalogue est conçu autour de produits traçables provenant de fournisseurs de confiance.",
    deliveryTitle: "Livraison en Algérie",
    deliveryBody:
      "Les frais, délais et disponibilités sont présentés clairement selon la wilaya et la commune.",
    supportTitle: "Accompagnement humain",
    supportBody:
      "Notre équipe reste disponible pour les questions liées aux produits, aux commandes et à la livraison.",
    responsibleTitle: "Vente responsable",
    responsibleBody:
      "Les produits réglementés et les médicaments sur ordonnance ne sont pas vendus en ligne sans le cadre requis.",
    promiseTitle: "Notre engagement",
    promiseBody:
      "Vous proposer une boutique fiable, accessible en français, arabe et anglais, avec des prix en dinars et un parcours pensé pour le mobile.",
    shop: "Découvrir la boutique",
    contact: "Contacter l'équipe"
  },
  ar: {
    eyebrow: "من نحن في داوكار",
    title: "الصحة عبر الإنترنت، بثقة أكبر.",
    intro:
      "تقرّب داوكار منتجات الصحة والعناية وشبه الصيدلة من العائلات في الجزائر، من خلال تجربة بسيطة وواضحة ومهتمة بالتفاصيل.",
    missionTitle: "مهمتنا",
    missionBody:
      "تسهيل الوصول إلى منتجات أصلية مختارة، وتقديم معلومات مفيدة دون وعود مضللة، ومرافقة كل طلب حتى التوصيل.",
    valuesTitle: "ما يوجّه خدمتنا",
    authenticTitle: "منتجات أصلية",
    authenticBody:
      "يُبنى الكتالوج حول منتجات قابلة للتتبع ومن موردين موثوقين.",
    deliveryTitle: "التوصيل في الجزائر",
    deliveryBody:
      "تُعرض الرسوم والآجال والتوفر بوضوح حسب الولاية والبلدية.",
    supportTitle: "مرافقة بشرية",
    supportBody:
      "يبقى فريقنا متاحًا للأسئلة المتعلقة بالمنتجات والطلبات والتوصيل.",
    responsibleTitle: "بيع مسؤول",
    responsibleBody:
      "لا تُباع المنتجات المنظمة والأدوية بوصفة طبية عبر الإنترنت خارج الإطار المطلوب.",
    promiseTitle: "التزامنا",
    promiseBody:
      "تقديم متجر موثوق ومتاح بالعربية والفرنسية والإنجليزية، بأسعار بالدينار وتجربة مناسبة للهاتف.",
    shop: "اكتشف المتجر",
    contact: "تواصل مع الفريق"
  },
  en: {
    eyebrow: "ABOUT DAWACARE",
    title: "Online health shopping, with more confidence.",
    intro:
      "DAWACARE brings health, wellness and parapharmacy products closer to families across Algeria through a simple, clear and attentive experience.",
    missionTitle: "Our mission",
    missionBody:
      "Make a selection of authentic products easier to access, provide useful information without misleading claims, and support every order through delivery.",
    valuesTitle: "What guides our service",
    authenticTitle: "Authentic products",
    authenticBody:
      "The catalogue is designed around traceable products from trusted suppliers.",
    deliveryTitle: "Delivery across Algeria",
    deliveryBody:
      "Fees, lead times and availability are presented clearly for each wilaya and commune.",
    supportTitle: "Human support",
    supportBody:
      "Our team remains available for questions about products, orders and delivery.",
    responsibleTitle: "Responsible retail",
    responsibleBody:
      "Regulated and prescription-only products are not sold online outside the required framework.",
    promiseTitle: "Our commitment",
    promiseBody:
      "Provide a reliable store in Arabic, French and English, with prices in dinars and a mobile-first purchase journey.",
    shop: "Explore the shop",
    contact: "Contact the team"
  }
};

export default async function AboutPage() {
  const { locale } = await getDictionary();
  const content = aboutCopy[locale];
  const values = [
    {
      Icon: BadgeCheck,
      title: content.authenticTitle,
      body: content.authenticBody
    },
    {
      Icon: Truck,
      title: content.deliveryTitle,
      body: content.deliveryBody
    },
    {
      Icon: Headphones,
      title: content.supportTitle,
      body: content.supportBody
    },
    {
      Icon: ShieldCheck,
      title: content.responsibleTitle,
      body: content.responsibleBody
    }
  ];

  return (
    <div className="dc-about-page">
      <section className="dc-about-hero">
        <div className="dc-about-hero-copy">
          <div className="dc-reference-kicker">
            <span aria-hidden="true" /> {content.eyebrow}
          </div>
          <h1>{content.title}</h1>
          <p>{content.intro}</p>
          <div className="dc-about-actions">
            <Link href="/shop" className="dc-reference-button dc-reference-button-primary">
              {content.shop} <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link href="/contact" className="dc-reference-button dc-reference-button-secondary">
              {content.contact}
            </Link>
          </div>
        </div>

        <div className="dc-about-mission" aria-labelledby="dc-about-mission-title">
          <span className="dc-about-mission-icon" aria-hidden="true">
            <HeartHandshake size={36} />
          </span>
          <h2 id="dc-about-mission-title">{content.missionTitle}</h2>
          <p>{content.missionBody}</p>
        </div>
      </section>

      <section className="dc-about-values" aria-labelledby="dc-about-values-title">
        <div className="dc-reference-section-heading">
          <span aria-hidden="true" />
          <h2 id="dc-about-values-title">{content.valuesTitle}</h2>
          <span aria-hidden="true" />
        </div>
        <div className="dc-about-value-grid">
          {values.map(({ Icon, title, body }) => (
            <article key={title} className="dc-about-value-card">
              <span aria-hidden="true"><Icon size={26} /></span>
              <h3>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="dc-about-promise">
        <div>
          <p className="dc-about-promise-label">DAWACARE</p>
          <h2>{content.promiseTitle}</h2>
          <p>{content.promiseBody}</p>
        </div>
        <Link href="/shop" className="dc-reference-button dc-reference-button-light">
          {content.shop} <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
