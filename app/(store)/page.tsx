import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight, Baby, HeartPulse, Leaf, Pill, ShieldCheck, Stethoscope, Truck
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

export const metadata: Metadata = {
  title: "DAWACARE — Votre santé, notre priorité",
  description: "Découvrez le catalogue DAWACARE : produits de santé, soins et bien-être en Algérie."
};

const categoryVisuals = [
  { slug: "medicaments", image: "/images/categories/medicaments.jpg", Icon: Pill },
  { slug: "soins-visage", image: "/images/categories/soins-visage.jpg", Icon: Leaf },
  { slug: "bebe-maman", image: "/images/categories/bebe-maman.jpg", Icon: Baby },
  { slug: "complements", image: "/images/categories/complements.jpg", Icon: HeartPulse },
  { slug: "materiel-medical", image: "/images/categories/materiel-medical.jpg", Icon: Stethoscope },
  { slug: "hygiene", image: "/images/categories/hygiene.jpg", Icon: ShieldCheck }
];

export default async function HomePage() {
  const { locale, t } = await getDictionary();
  const copy = getStorefrontCopy(locale);
  const [categoriesResult, featuredResult, newResult] = await Promise.all([
    getStorefrontCategories(),
    searchStorefrontProducts({ featured: true, limit: 8 }),
    searchStorefrontProducts({ sort: "newest", limit: 8 })
  ]);

  const categories = categoriesResult.status === "ok" ? categoriesResult.data.slice(0, 6) : [];
  const featured = featuredResult.status === "ok" ? featuredResult.data.products.slice(0, 8) : [];
  const newest = newResult.status === "ok" ? newResult.data.products.slice(0, 8) : [];
  // Use the bundled editorial pharmacy photograph for a consistent hero crop.
  // Product photography belongs in product cards, not as a full-bleed hero background.
  const heroImage = "/images/categories/complements.jpg";

  const promoCards = locale === "fr"
    ? [
        { title: "Jusqu'à 30 % de réduction", body: "Sur une sélection de produits", href: "/shop?sort=offers", image: "/images/categories/medicaments.jpg", action: "Acheter" },
        { title: "Livraison gratuite", body: "Partout en Algérie dès 3 000 DA", href: "/shop", image: "/images/categories/complements.jpg", action: "Découvrir" },
        { title: "Produits 100 % authentiques", body: "Votre confiance est notre priorité", href: "/#dc-commitments", image: "/images/categories/materiel-medical.jpg", action: "Nos engagements" }
      ]
    : locale === "ar"
      ? [
          { title: "خصم يصل إلى 30٪", body: "على منتجات مختارة", href: "/shop?sort=offers", image: "/images/categories/medicaments.jpg", action: "تسوق الآن" },
          { title: "توصيل مجاني", body: "في جميع أنحاء الجزائر ابتداءً من 3000 دج", href: "/shop", image: "/images/categories/complements.jpg", action: "اكتشف" },
          { title: "منتجات أصلية 100٪", body: "ثقتكم أولويتنا", href: "/#dc-commitments", image: "/images/categories/materiel-medical.jpg", action: "التزاماتنا" }
        ]
      : [
          { title: "Up to 30% Off", body: "On selected products", href: "/shop?sort=offers", image: "/images/categories/medicaments.jpg", action: "Shop now" },
          { title: "Free Delivery Across Algeria", body: "On orders over 3,000 DA", href: "/shop", image: "/images/categories/complements.jpg", action: "Explore" },
          { title: "100% Genuine Products", body: "Your trust is our priority", href: "/#dc-commitments", image: "/images/categories/materiel-medical.jpg", action: "Learn more" }
      ];

  return (
    <main className="dc-home">
      <section className="dc-hero">
        <div className="dc-hero-copy">
          <span className="dc-kicker"><span /> DAWACARE</span>
          <h1>{copy.home.heroTitle}<br /><em>{copy.home.heroAccent}</em></h1>
          <p>{copy.home.heroBody}</p>
          <div className="dc-hero-actions">
            <Link href="/shop" className="dc-button-primary">{copy.home.heroCta}<ArrowRight size={17} /></Link>
            <Link href="/#dc-categories" className="dc-button-secondary">{copy.home.heroSecondary}</Link>
          </div>
          <div className="dc-trust-points">
            <span><Truck size={20} />{copy.home.service2Title}</span>
            <span><ShieldCheck size={20} />{copy.home.heroPoint3}</span>
            <span><HeartPulse size={20} />{copy.home.service4Title}</span>
          </div>
        </div>
        <div className="dc-hero-visual">
          <Image src={heroImage} alt="DAWACARE pharmacy bottle, wellness leaves and health products" fill priority sizes="(max-width: 800px) 100vw, 55vw" />
          <div className="dc-hero-visual-shade" />
          <div className="dc-hero-brand-note"><span>Your Health...</span><strong>Our Priority</strong><i /></div>
        </div>
      </section>

      <nav className="dc-category-bar" id="dc-categories" aria-label={copy.home.categoriesTitle}>
        {categoryVisuals.map(({ slug, Icon }) => {
          const category = categories.find((item) => item.slug === slug);
          const label = category ? localizeField(category, "name", locale) : slug.replaceAll("-", " ");
          return (
            <Link href={"/category/" + slug} key={slug}>
              <Icon size={25} strokeWidth={1.8} />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      <section className="dc-promo-grid" aria-label={copy.home.editorialTitle}>
        {promoCards.map((card, index) => (
          <Link href={card.href} className={"dc-promo-card dc-promo-" + index} key={card.href}>
            <Image src={card.image} alt="" fill sizes="(max-width: 760px) 100vw, 33vw" />
            <span className="dc-promo-overlay" />
            <span className="dc-promo-copy"><small>{copy.home.editorialTag}</small><b>{card.title}</b><span>{card.body}</span><strong>{card.action}<ArrowRight size={14} /></strong></span>
          </Link>
        ))}
      </section>

      {categories.length > 0 ? (
        <section className="dc-section">
          <div className="dc-section-heading">
            <div><span className="dc-kicker">{copy.home.categoriesEyebrow}</span><h2>{copy.home.categoriesTitle}</h2><p>{copy.home.categoriesBody}</p></div>
            <Link href="/shop" className="dc-view-all">{copy.home.categoriesCta}<ArrowRight size={16} /></Link>
          </div>
          <div className="dc-category-cards">
            {categories.map((category, index) => {
              const visual = categoryVisuals.find((item) => item.slug === category.slug) ?? categoryVisuals[index % categoryVisuals.length];
              const image = category.image_url && category.image_url !== "image" && category.image_url.startsWith("/") ? category.image_url : visual.image;
              return (
                <Link href={"/category/" + category.slug} className="dc-category-card" key={category.id}>
                  <span className="dc-category-image"><Image src={image} alt="" fill sizes="(max-width: 700px) 45vw, 18vw" /></span>
                  <b>{localizeField(category, "name", locale)}</b>
                  <small>{category.product_count} {copy.common.products}</small>
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}

      {featured.length > 0 ? (
        <section className="dc-section dc-products-section">
          <div className="dc-section-heading">
            <div><span className="dc-kicker">{copy.home.featuredEyebrow}</span><h2>{copy.home.featuredTitle}</h2><p>{copy.home.featuredBody}</p></div>
            <Link href="/shop" className="dc-view-all">{copy.home.featuredCta}<ArrowRight size={16} /></Link>
          </div>
          <ProductRail label={copy.home.featuredTitle} previousLabel={copy.common.previous} nextLabel={copy.common.next}>
            {featured.map((product) => <div className="rail-item" key={product.id}><ProductCard product={product} locale={locale} t={t} /></div>)}
          </ProductRail>
        </section>
      ) : (
        <section className="dc-empty-catalog"><Pill size={28} /><h2>{t.home.categoriesEmpty}</h2><Link href="/shop">{copy.home.categoriesCta}<ArrowRight size={15} /></Link></section>
      )}

      {newest.length > 0 ? (
        <section className="dc-section dc-products-section">
          <div className="dc-section-heading">
            <div><span className="dc-kicker">{copy.home.newEyebrow}</span><h2>{copy.home.newTitle}</h2><p>{copy.home.newBody}</p></div>
            <Link href="/shop?sort=newest" className="dc-view-all">{copy.home.newCta}<ArrowRight size={16} /></Link>
          </div>
          <ProductRail label={copy.home.newTitle} previousLabel={copy.common.previous} nextLabel={copy.common.next}>
            {newest.map((product) => <div className="rail-item" key={product.id}><ProductCard product={product} locale={locale} t={t} /></div>)}
          </ProductRail>
        </section>
      ) : null}

      <section className="dc-assurance" id="dc-commitments">
        <div><ShieldCheck size={25} /><span><b>{copy.home.safety1Title}</b><small>{copy.home.safety1Body}</small></span></div>
        <div><Truck size={25} /><span><b>{copy.home.service2Title}</b><small>{copy.home.service2Body}</small></span></div>
        <div><HeartPulse size={25} /><span><b>{copy.home.service4Title}</b><small>{copy.home.service4Body}</small></span></div>
      </section>
    </main>
  );
}
