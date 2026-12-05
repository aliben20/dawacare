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
    viewAll: "Voir tous les produits"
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
    viewAll: "عرض كل المنتجات"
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
    viewAll: "View All Products"
  }
};

export default async function HomePage() {
  const { locale, t } = await getDictionary();
  const copy = getStorefrontCopy(locale);
  const content = pageCopy[locale];
  const [categoriesResult, featuredResult] = await Promise.all([
    getStorefrontCategories(),
    searchStorefrontProducts({ featured: true, limit: 8 })
  ]);

  const categories = categoriesResult.status === "ok" ? categoriesResult.data.slice(0, 6) : [];
  const featured = featuredResult.status === "ok" ? featuredResult.data.products.slice(0, 8) : [];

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
          <span className="dc-hero-orbit dc-hero-orbit-one" />
          <span className="dc-hero-orbit dc-hero-orbit-two" />
          <span className="dc-hero-green-wave" />
          <span className="dc-hero-gold-wave" />
          <span className="dc-hero-leaf dc-hero-leaf-one" />
          <span className="dc-hero-leaf dc-hero-leaf-two" />
          <span className="dc-hero-leaf dc-hero-leaf-three" />
          <div className="dc-medicine-bottle">
            <span className="dc-bottle-cap" />
            <span className="dc-bottle-label">
              <HeartPulse size={57} strokeWidth={1.55} />
              <b>DAWA<span>CARE</span></b>
              <small>PHARMACIE EN LIGNE</small>
            </span>
          </div>
          <div className="dc-capsules">
            {Array.from({ length: 10 }, (_, index) => <i key={index} />)}
          </div>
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
            <Image src="/images/products/paracetamol-500.jpg" alt="" fill sizes="31vw" />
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
    </main>
  );
}
