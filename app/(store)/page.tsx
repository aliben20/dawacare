import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Baby,
  BadgeCheck,
  Headphones,
  HeartPulse,
  Leaf,
  LockKeyhole,
  Pill,
  ShieldCheck,
  Stethoscope,
  Truck
} from "lucide-react";

import { ProductCard } from "@/components/store/product-card";
import { ProductRail } from "@/components/store/product-rail";
import { getDictionary } from "@/lib/i18n/server";
import { getStorefrontCopy } from "@/lib/i18n/storefront";
import { localizeField } from "@/lib/i18n/localize";
import {
  getStorefrontCategories,
  searchStorefrontProducts
} from "@/lib/storefront/queries";
import type { Locale } from "@/lib/types";

export const metadata: Metadata = {
  title: "DAWACARE — Votre santé, notre priorité",
  description: "Découvrez le catalogue DAWACARE : produits de santé, soins et bien-être en Algérie."
};

const categoryVisuals = [
  { slug: "medicaments", Icon: Pill },
  { slug: "soins-visage", Icon: Leaf },
  { slug: "bebe-maman", Icon: Baby },
  { slug: "complements", Icon: HeartPulse },
  { slug: "materiel-medical", Icon: Stethoscope },
  { slug: "hygiene", Icon: ShieldCheck }
];

const pageCopy: Record<Locale, {
  heroEyebrow: string;
  heroTitle: string;
  heroAccent: string;
  heroBody: string;
  shop: string;
  commitments: string;
  delivery: string;
  secure: string;
  support: string;
  scriptOne: string;
  scriptTwo: string;
  categories: string[];
  saleUpTo: string;
  saleOff: string;
  saleBody: string;
  shopNow: string;
  deliveryBadge: string;
  deliveryTitle: string;
  deliveryBody: string;
  genuineTitle: string;
  genuineBody: string;
  learnMore: string;
  bestSellers: string;
  viewAll: string;
  departmentsTitle: string;
  departmentsBody: string;
  newArrivalsTitle: string;
  whyTitle: string;
  whyBody: string;
  deliveryDetail: string;
  secureDetail: string;
  supportDetail: string;
}> = {
  fr: {
    heroEyebrow: "DAWACARE",
    heroTitle: "Prenez soin de vous.",
    heroAccent: "En toute confiance.",
    heroBody: "Une pharmacie en ligne de confiance en Algérie, avec des produits de qualité, une livraison fiable et un accompagnement professionnel.",
    shop: "Découvrir la boutique",
    commitments: "Nos engagements",
    delivery: "Livraison rapide partout en Algérie",
    secure: "Paiements sécurisés",
    support: "Accompagnement professionnel 24/7",
    scriptOne: "Votre santé...",
    scriptTwo: "Notre priorité",
    categories: ["Médicaments", "Soins visage", "Bébé & Maman", "Vitamines & Compléments", "Matériel médical", "Bien-être"],
    saleUpTo: "Jusqu’à",
    saleOff: "30% de remise",
    saleBody: "Sur une sélection de produits",
    shopNow: "Acheter",
    deliveryBadge: "Livraison offerte",
    deliveryTitle: "Partout en Algérie",
    deliveryBody: "Dès 3000 DA d’achat",
    genuineTitle: "Produits 100% authentiques",
    genuineBody: "Votre confiance est notre priorité",
    learnMore: "En savoir plus",
    bestSellers: "Nos meilleures ventes",
    viewAll: "Voir tous les produits",
    departmentsTitle: "Explorez nos univers",
    departmentsBody: "Des essentiels de santé, de soin et de bien-être réunis au même endroit.",
    newArrivalsTitle: "Les nouveautés",
    whyTitle: "Une expérience pharmacie plus sereine",
    whyBody: "Les bons produits, des informations claires et une équipe à votre écoute.",
    deliveryDetail: "Consultez les frais et délais indicatifs selon votre destination avant de confirmer votre commande.",
    secureDetail: "Retrouvez les moyens de paiement proposés au moment de valider votre commande.",
    supportDetail: "Contactez la pharmacie pour vos questions sur les produits ou la livraison."
  },
  ar: {
    heroEyebrow: "DAWACARE",
    heroTitle: "اعتنِ بصحتك.",
    heroAccent: "بكل ثقة.",
    heroBody: "صيدلية إلكترونية موثوقة في الجزائر، بمنتجات عالية الجودة وتوصيل موثوق ودعم مهني.",
    shop: "اكتشف المتجر",
    commitments: "التزاماتنا",
    delivery: "توصيل سريع عبر الجزائر",
    secure: "دفع آمن",
    support: "دعم مهني على مدار الساعة",
    scriptOne: "صحتكم...",
    scriptTwo: "أولويتنا",
    categories: ["الأدوية", "العناية بالبشرة", "الأم والطفل", "الفيتامينات والمكملات", "الأجهزة الطبية", "العافية"],
    saleUpTo: "خصم يصل إلى",
    saleOff: "30%",
    saleBody: "على منتجات مختارة",
    shopNow: "تسوق الآن",
    deliveryBadge: "توصيل مجاني",
    deliveryTitle: "عبر الجزائر",
    deliveryBody: "للطلبات فوق 3000 دج",
    genuineTitle: "منتجات أصلية 100%",
    genuineBody: "ثقتكم هي أولويتنا",
    learnMore: "اعرف المزيد",
    bestSellers: "الأكثر مبيعًا",
    viewAll: "عرض كل المنتجات",
    departmentsTitle: "اكتشفوا أقسامنا",
    departmentsBody: "مستلزمات الصحة والعناية والراحة اليومية في مكان واحد.",
    newArrivalsTitle: "وصل حديثًا",
    whyTitle: "تجربة صيدلية أكثر راحة",
    whyBody: "منتجات مختارة ومعلومات واضحة وفريق يستمع إلى احتياجاتكم.",
    deliveryDetail: "اطّلع على رسوم ومدة التوصيل التقديرية حسب وجهتك قبل تأكيد الطلب.",
    secureDetail: "راجع وسائل الدفع المتاحة عند إتمام طلبك.",
    supportDetail: "تواصل مع الصيدلية للمساعدة بشأن المنتجات أو التوصيل."
  },
  en: {
    heroEyebrow: "DAWACARE",
    heroTitle: "Take care of yourself.",
    heroAccent: "With confidence.",
    heroBody: "A trusted online pharmacy in Algeria, with quality products, reliable delivery and professional support.",
    shop: "Explore Our Shop",
    commitments: "Our Commitments",
    delivery: "Fast Delivery Across Algeria",
    secure: "Secure Payments",
    support: "Professional Support 24/7",
    scriptOne: "Your Health...",
    scriptTwo: "Our Priority",
    categories: ["Medicines", "Skincare", "Baby & Mom", "Vitamins & Supplements", "Medical Devices", "Wellness"],
    saleUpTo: "Up to",
    saleOff: "30% Off",
    saleBody: "On selected products",
    shopNow: "Shop Now",
    deliveryBadge: "Free Delivery",
    deliveryTitle: "Across Algeria",
    deliveryBody: "On orders over 3000 DA",
    genuineTitle: "100% Genuine Products",
    genuineBody: "Your trust is our priority",
    learnMore: "Learn More",
    bestSellers: "Our Best Sellers",
    viewAll: "View All Products",
    departmentsTitle: "Explore our departments",
    departmentsBody: "Health, care and everyday wellness essentials, all in one place.",
    newArrivalsTitle: "Just arrived",
    whyTitle: "A more reassuring pharmacy experience",
    whyBody: "Thoughtful product choices, clear information and a team ready to help.",
    deliveryDetail: "Check indicative delivery fees and times for your destination before confirming your order.",
    secureDetail: "Review the payment methods available for your order at checkout.",
    supportDetail: "Contact the pharmacy team for help with products or delivery."
  }
};

export default async function HomePage() {
  const { locale, t } = await getDictionary();
  const copy = getStorefrontCopy(locale);
  const content = pageCopy[locale];
  const [categoriesResult, featuredResult, newestResult] = await Promise.all([
    getStorefrontCategories(),
    searchStorefrontProducts({ featured: true, limit: 8 }),
    searchStorefrontProducts({ sort: "newest", limit: 12 })
  ]);

  const categories = categoriesResult.status === "ok" ? categoriesResult.data.slice(0, 6) : [];
  const featured = featuredResult.status === "ok" ? featuredResult.data.products.slice(0, 8) : [];
  const featuredIds = new Set(featured.map((product) => product.id));
  const newArrivals = newestResult.status === "ok"
    ? newestResult.data.products.filter((product) => !featuredIds.has(product.id)).slice(0, 4)
    : [];

  return (
    <main className="dc-reference-home">
      <section className="dc-reference-hero" aria-labelledby="dc-home-title">
        <div className="dc-reference-hero-copy">
          <span className="dc-reference-kicker"><i aria-hidden="true" />{content.heroEyebrow}</span>
          <h1 id="dc-home-title">
            {content.heroTitle}
            <em>{content.heroAccent}</em>
          </h1>
          <p>{content.heroBody}</p>
          <div className="dc-reference-actions">
            <Link href="/shop" className="dc-reference-primary">
              {content.shop}<ArrowRight size={18} className="directional-icon" aria-hidden="true" />
            </Link>
            <Link href="/#engagements" className="dc-reference-secondary">
              {content.commitments}
            </Link>
          </div>
          <div className="dc-reference-benefits" id="engagements">
            <span><Truck size={25} aria-hidden="true" /><b>{content.delivery}</b></span>
            <span><LockKeyhole size={25} aria-hidden="true" /><b>{content.secure}</b></span>
            <span><Headphones size={25} aria-hidden="true" /><b>{content.support}</b></span>
          </div>
        </div>

        <div className="dc-reference-hero-art" aria-hidden="true">
          <Image
            src="/images/dawacare-home-hero-wide.webp"
            alt=""
            width={600}
            height={338}
            priority
            className="dc-reference-hero-photo"
          />
          <div className="dc-script-message">
            <span>{content.scriptOne}</span>
            <b>{content.scriptTwo}</b>
            <i />
          </div>
          <div className="dc-slider-dots"><i /><i /><i /></div>
          <div className="dc-slider-arrows"><button type="button" aria-label={copy.common.previous}><ArrowLeft size={17} /></button><button type="button" aria-label={copy.common.next}><ArrowRight size={17} /></button></div>
        </div>
      </section>

      <nav className="dc-reference-categories" aria-label={copy.home.categoriesTitle}>
        {categoryVisuals.map(({ slug, Icon }, index) => {
          const category = categories.find((item) => item.slug === slug);
          const label = category ? localizeField(category, "name", locale) : content.categories[index];
          return (
            <Link href={`/category/${slug}`} key={slug}>
              <Icon size={28} strokeWidth={1.8} aria-hidden="true" />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      <section className="dc-reference-promos" aria-label={copy.home.editorialTitle}>
        <Link href="/shop?featured=true" className="dc-reference-promo dc-promo-sale">
          <span className="dc-reference-promo-copy">
            <small>{content.saleUpTo}</small>
            <b>{content.saleOff}</b>
            <span>{content.saleBody}</span>
            <strong>{content.shopNow}<ArrowRight size={14} className="directional-icon" /></strong>
          </span>
          <span className="dc-reference-promo-image dc-promo-product-image">
            <Image src="/images/products/multivitamines.jpg" alt="" fill sizes="(max-width: 760px) 45vw, 18vw" />
          </span>
        </Link>

        <Link href="/delivery" className="dc-reference-promo dc-promo-delivery">
          <span className="dc-reference-promo-copy">
            <small>{content.deliveryBadge}</small>
            <b>{content.deliveryTitle}</b>
            <span>{content.deliveryBody}</span>
          </span>
          <span className="dc-delivery-truck-art" aria-hidden="true">
            <i className="dc-truck-box"><HeartPulse size={23} /><b>DAWACARE</b></i>
            <i className="dc-truck-cabin" />
            <i className="dc-truck-wheel dc-wheel-one" />
            <i className="dc-truck-wheel dc-wheel-two" />
          </span>
        </Link>

        <Link href="/legal" className="dc-reference-promo dc-promo-genuine">
          <span className="dc-reference-promo-copy">
            <BadgeCheck size={35} aria-hidden="true" />
            <b>{content.genuineTitle}</b>
            <span>{content.genuineBody}</span>
            <strong>{content.learnMore}<ArrowRight size={14} className="directional-icon" /></strong>
          </span>
          <Stethoscope className="dc-stethoscope-art" size={166} strokeWidth={1.25} aria-hidden="true" />
        </Link>
      </section>

      <section className="dc-home-departments" aria-labelledby="dc-home-departments-title">
        <div className="dc-home-section-heading">
          <div>
            <span className="dc-home-eyebrow">DAWACARE</span>
            <h2 id="dc-home-departments-title">{content.departmentsTitle}</h2>
            <p>{content.departmentsBody}</p>
          </div>
          <Link href="/shop">{content.viewAll}<ArrowRight size={18} className="directional-icon" /></Link>
        </div>
        <div className="dc-home-department-grid">
          {categories.map((category) => {
            const visual = categoryVisuals.find((item) => item.slug === category.slug);
            const Icon = visual?.Icon ?? Pill;
            const label = localizeField(category, "name", locale);
            const description = localizeField(category, "description", locale);
            const imageUrl = typeof category.image_url === "string" && category.image_url.startsWith("/")
              ? category.image_url
              : null;
            return (
              <Link href={`/category/${category.slug}`} className="dc-home-department-card" key={category.id}>
                <span className="dc-home-department-image">
                  {imageUrl ? (
                    <Image src={imageUrl} alt="" fill sizes="(max-width: 650px) 50vw, (max-width: 1100px) 33vw, 20vw" />
                  ) : (
                    <Icon size={42} strokeWidth={1.35} aria-hidden="true" />
                  )}
                  <i aria-hidden="true" />
                </span>
                <span className="dc-home-department-copy">
                  <b>{label}</b>
                  <small>{description}</small>
                </span>
                <ArrowRight size={18} className="dc-home-department-arrow directional-icon" aria-hidden="true" />
              </Link>
            );
          })}
        </div>
      </section>

      <section className="dc-reference-products">
        <div className="dc-reference-products-heading">
          <h2>{content.bestSellers}<i aria-hidden="true" /></h2>
          <Link href="/shop">{content.viewAll}<ArrowRight size={17} className="directional-icon" /></Link>
        </div>
        {featured.length > 0 ? (
          <ProductRail label={content.bestSellers} previousLabel={copy.common.previous} nextLabel={copy.common.next}>
            {featured.map((product) => (
              <div className="rail-item" key={product.id}>
                <ProductCard product={product} locale={locale} t={t} />
              </div>
            ))}
          </ProductRail>
        ) : (
          <div className="dc-reference-empty">
            <Pill size={25} aria-hidden="true" />
            <p>{t.home.categoriesEmpty}</p>
            <Link href="/shop">{content.viewAll}</Link>
          </div>
        )}

      </section>

      {newArrivals.length > 0 ? (
        <section className="dc-reference-products dc-reference-new-arrivals" aria-labelledby="dc-new-arrivals-title">
          <div className="dc-reference-products-heading">
            <h2 id="dc-new-arrivals-title">{content.newArrivalsTitle}<i aria-hidden="true" /></h2>
            <Link href="/shop?sort=newest">{content.viewAll}<ArrowRight size={17} className="directional-icon" /></Link>
          </div>
          <ProductRail label={content.newArrivalsTitle} previousLabel={copy.common.previous} nextLabel={copy.common.next}>
            {newArrivals.map((product) => (
              <div className="rail-item" key={product.id}>
                <ProductCard product={product} locale={locale} t={t} />
              </div>
            ))}
          </ProductRail>
        </section>
      ) : null}

      <section className="dc-home-confidence" aria-labelledby="dc-home-confidence-title">
        <div className="dc-home-confidence-intro">
          <span className="dc-home-eyebrow">DAWACARE</span>
          <h2 id="dc-home-confidence-title">{content.whyTitle}</h2>
          <p>{content.whyBody}</p>
        </div>
        <div className="dc-home-confidence-grid">
          <article>
            <span className="dc-home-confidence-icon"><Truck size={27} aria-hidden="true" /></span>
            <div><h3>{content.delivery}</h3><p>{content.deliveryDetail}</p></div>
          </article>
          <article>
            <span className="dc-home-confidence-icon"><LockKeyhole size={27} aria-hidden="true" /></span>
            <div><h3>{content.secure}</h3><p>{content.secureDetail}</p></div>
          </article>
          <article>
            <span className="dc-home-confidence-icon"><Headphones size={27} aria-hidden="true" /></span>
            <div><h3>{content.support}</h3><p>{content.supportDetail}</p></div>
          </article>
        </div>
      </section>
    </main>
  );
}
