import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Baby,
  Check,
  ClipboardCheck,
  CreditCard,
  Headset,
  HeartPulse,
  LockKeyhole,
  MapPin,
  PackageCheck,
  PhoneCall,
  Pill,
  Search,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Truck
} from "lucide-react";

import { ProductCard } from "@/components/store/product-card";
import { ProductRail } from "@/components/store/product-rail";
import { formatDzd, formatNumber } from "@/lib/format";
import { getDictionary } from "@/lib/i18n/server";
import { getStorefrontCopy } from "@/lib/i18n/storefront";
import { localizeField } from "@/lib/i18n/localize";
import {
  getDeliveryZones,
  getPublicSettings,
  getStorefrontCategories,
  searchStorefrontProducts
} from "@/lib/storefront/queries";

export const metadata: Metadata = {
  title: "DAWACARE — Votre santé, notre priorité",
  description:
    "Parapharmacie et produits de santé en ligne en Algérie. Catalogue vérifié, commande confirmée par téléphone, paiement à la livraison."
};

const categoryIcons = [Pill, Sparkles, Stethoscope, Baby, HeartPulse, ShieldCheck];

export default async function HomePage() {
  const { locale, t } = await getDictionary();
  const copy = getStorefrontCopy(locale);
  const [categoriesResult, featuredResult, newResult, zonesResult, settingsResult] =
    await Promise.all([
      getStorefrontCategories(),
      searchStorefrontProducts({ featured: true, limit: 8 }),
      searchStorefrontProducts({ sort: "newest", limit: 8 }),
      getDeliveryZones(),
      getPublicSettings()
    ]);

  const categories = categoriesResult.status === "ok" ? categoriesResult.data.slice(0, 6) : [];
  const featured =
    featuredResult.status === "ok" ? featuredResult.data.products.slice(0, 8) : [];
  const newProducts = newResult.status === "ok" ? newResult.data.products.slice(0, 8) : [];
  const zones = zonesResult.status === "ok" ? zonesResult.data : [];
  const preview = settingsResult.status === "unconfigured";
  const heroProduct = featured[0] ?? newProducts[0] ?? null;

  const allProducts = [...featured, ...newProducts];
  function imageFor(slug: string) {
    const category = categories.find((entry) => entry.slug === slug);
    if (category?.image_url) return category.image_url;
    return allProducts.find((product) => product.category_slug === slug)?.image_url ?? null;
  }

  const coveredWilayas = new Set(zones.map((zone) => zone.wilaya_code)).size;
  const fees = zones.map((zone) => zone.fee_dzd).filter((fee) => Number.isFinite(fee));
  const minFee = fees.length > 0 ? Math.min(...fees) : null;
  const maxDays = zones.reduce(
    (max, zone) => Math.max(max, zone.estimated_days_max ?? 0),
    0
  );
  const bands: typeof zones = [];
  const seenBands = new Set<string>();
  for (const zone of zones) {
    const key = `${zone.fee_dzd}-${zone.estimated_days_min}-${zone.estimated_days_max}`;
    if (seenBands.has(key)) continue;
    seenBands.add(key);
    bands.push(zone);
    if (bands.length === 4) break;
  }

  const editorialCards = [
    {
      slug: "soins-visage",
      title: copy.home.editorial1Title,
      body: copy.home.editorial1Body,
      cta: copy.home.editorial1Cta
    },
    {
      slug: "bebe-maman",
      title: copy.home.editorial2Title,
      body: copy.home.editorial2Body,
      cta: copy.home.editorial2Cta
    },
    {
      slug: "hygiene",
      title: copy.home.editorial3Title,
      body: copy.home.editorial3Body,
      cta: copy.home.editorial3Cta
    }
  ];

  return (
    <div className="home-page">
      <section className="home-hero">
        <div className="home-hero-copy">
          <div className="eyebrow">
            <span aria-hidden="true" /> {copy.home.heroEyebrow}
          </div>
          <h1>
            {copy.home.heroTitle}
            <br />
            <em>{copy.home.heroAccent}</em>
          </h1>
          <p>{copy.home.heroBody}</p>
          <div className="hero-actions">
            <Link href="/shop" className="button button-dark">
              {copy.home.heroCta} <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link href="/#categories" className="text-link">
              {copy.home.heroSecondary}
            </Link>
          </div>
          <ul className="hero-points">
            <li>
              <Check size={14} aria-hidden="true" /> {copy.home.heroPoint1}
            </li>
            <li>
              <Check size={14} aria-hidden="true" /> {copy.home.heroPoint2}
            </li>
            <li>
              <Check size={14} aria-hidden="true" /> {copy.home.heroPoint3}
            </li>
          </ul>
          <div className="hero-note">
            <ShieldCheck size={16} aria-hidden="true" /> {copy.home.heroNote}
          </div>
        </div>

        <div className="home-hero-art">
          <div className="hero-image-frame">
            {heroProduct?.image_url ? (
              <Image
                src={heroProduct.image_url}
                alt={heroProduct.image_alt || localizeField(heroProduct, "name", locale)}
                fill
                priority
                sizes="(max-width: 900px) 90vw, 46vw"
                style={{ objectFit: "cover" }}
              />
            ) : (
              <span className="hero-image-fallback" aria-hidden="true">
                <HeartPulse size={72} strokeWidth={1.1} />
              </span>
            )}
            <div className="hero-image-shade" />
            <div className="hero-product-card">
              <span>{copy.home.heroCardEyebrow}</span>
              {heroProduct ? (
                <>
                  <b>{localizeField(heroProduct, "name", locale)}</b>
                  <div>
                    <strong>{formatDzd(heroProduct.price_dzd, locale)}</strong>
                    <Link href={`/product/${heroProduct.slug}`}>
                      {t.shop.viewProduct} <ArrowRight size={13} aria-hidden="true" />
                    </Link>
                  </div>
                </>
              ) : (
                <>
                  <b>{copy.home.heroCardTitle}</b>
                  <p>{copy.home.heroCardBody}</p>
                </>
              )}
            </div>
          </div>
          <div className="hero-float hero-float-delivery">
            <Truck size={19} aria-hidden="true" />
            <span>
              <b>{copy.home.service2Title}</b>
              <small>{copy.home.service2Body}</small>
            </span>
          </div>
          <div className="hero-float hero-float-seal">
            <ShieldCheck size={19} aria-hidden="true" />
            <span>
              <b>{copy.home.heroPoint3}</b>
              <small>{copy.home.service4Body}</small>
            </span>
          </div>
        </div>
      </section>

      <section className="service-strip" aria-label={copy.home.heroSecondary}>
        <div>
          <Sparkles aria-hidden="true" />
          <span>
            <b>{copy.home.service1Title}</b>
            <small>{copy.home.service1Body}</small>
          </span>
        </div>
        <div>
          <Truck aria-hidden="true" />
          <span>
            <b>{copy.home.service2Title}</b>
            <small>{copy.home.service2Body}</small>
          </span>
        </div>
        <div>
          <CreditCard aria-hidden="true" />
          <span>
            <b>{copy.home.service3Title}</b>
            <small>{copy.home.service3Body}</small>
          </span>
        </div>
        <div>
          <Headset aria-hidden="true" />
          <span>
            <b>{copy.home.service4Title}</b>
            <small>{copy.home.service4Body}</small>
          </span>
        </div>
      </section>

      <section className="home-section" id="categories" aria-labelledby="categories-title">
        <div className="section-heading">
          <div>
            <div className="eyebrow">{copy.home.categoriesEyebrow}</div>
            <h2 id="categories-title">{copy.home.categoriesTitle}</h2>
            <p>{copy.home.categoriesBody}</p>
          </div>
          <Link href="/shop" className="text-link">
            {copy.home.categoriesCta} <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        {categories.length === 0 ? (
          <div className="notice">
            <ShieldCheck size={16} aria-hidden="true" />
            <div>{t.home.categoriesEmpty}</div>
          </div>
        ) : (
          <div className="home-category-grid">
            {categories.map((category, index) => {
              const Icon = categoryIcons[index % categoryIcons.length];
              const name = localizeField(category, "name", locale);
              const description = localizeField(category, "description", locale);
              return (
                <Link
                  href={`/category/${category.slug}`}
                  className={`home-category-card tone-${index}`}
                  key={category.id}
                >
                  <span className="home-category-media">
                    {category.image_url ? (
                      <Image
                        src={category.image_url}
                        alt=""
                        fill
                        sizes="(max-width: 720px) 100vw, (max-width: 1100px) 50vw, 33vw"
                        style={{ objectFit: "cover" }}
                      />
                    ) : (
                      <span className="home-category-fallback" aria-hidden="true">
                        <Icon size={34} strokeWidth={1.3} />
                      </span>
                    )}
                    <span className="home-category-count">
                      {formatNumber(category.product_count, locale)} {copy.common.products}
                    </span>
                  </span>
                  <span className="home-category-body">
                    <b>{name}</b>
                    <small>{description}</small>
                    <span className="home-category-link">
                      {copy.mega.view} <ArrowRight size={14} aria-hidden="true" />
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {featured.length > 0 ? (
        <section className="home-section" aria-labelledby="featured-title">
          <div className="section-heading">
            <div>
              <div className="eyebrow">{copy.home.featuredEyebrow}</div>
              <h2 id="featured-title">{copy.home.featuredTitle}</h2>
              <p>{copy.home.featuredBody}</p>
            </div>
            <Link href="/shop" className="text-link">
              {copy.home.featuredCta} <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <ProductRail
            label={copy.home.featuredTitle}
            previousLabel={copy.common.previous}
            nextLabel={copy.common.next}
          >
            {featured.map((product) => (
              <div className="rail-item" key={product.id}>
                <ProductCard product={product} locale={locale} t={t} />
              </div>
            ))}
          </ProductRail>
        </section>
      ) : null}

      <section className="home-section editorial-section" aria-labelledby="editorial-title">
        <div className="section-heading">
          <div>
            <div className="eyebrow">{copy.home.editorialEyebrow}</div>
            <h2 id="editorial-title">{copy.home.editorialTitle}</h2>
            <p>{copy.home.editorialBody}</p>
          </div>
        </div>
        <div className="editorial-grid">
          {editorialCards.map((card) => {
            const image = imageFor(card.slug);
            return (
              <Link href={`/category/${card.slug}`} className="editorial-card" key={card.slug}>
                <span className="editorial-media">
                  {image ? (
                    <Image
                      src={image}
                      alt=""
                      fill
                      sizes="(max-width: 900px) 100vw, 33vw"
                      style={{ objectFit: "cover" }}
                    />
                  ) : (
                    <span className="editorial-fallback" aria-hidden="true">
                      <HeartPulse size={42} strokeWidth={1.1} />
                    </span>
                  )}
                  <span className="editorial-tag">{copy.home.editorialTag}</span>
                </span>
                <span className="editorial-body">
                  <b>{card.title}</b>
                  <small>{card.body}</small>
                  <span className="text-link small">
                    {card.cta} <ArrowRight size={14} aria-hidden="true" />
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {newProducts.length > 0 ? (
        <section className="home-section" id="nouveautes" aria-labelledby="new-title">
          <div className="section-heading">
            <div>
              <div className="eyebrow">{copy.home.newEyebrow}</div>
              <h2 id="new-title">{copy.home.newTitle}</h2>
              <p>{copy.home.newBody}</p>
            </div>
            <Link href="/shop?sort=newest" className="text-link">
              {copy.home.newCta} <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <ProductRail
            label={copy.home.newTitle}
            previousLabel={copy.common.previous}
            nextLabel={copy.common.next}
          >
            {newProducts.map((product) => (
              <div className="rail-item" key={product.id}>
                <ProductCard product={product} locale={locale} t={t} />
              </div>
            ))}
          </ProductRail>
        </section>
      ) : null}

      <section className="home-section steps-section" aria-labelledby="steps-title">
        <div className="section-heading">
          <div>
            <div className="eyebrow">{copy.home.stepsEyebrow}</div>
            <h2 id="steps-title">{copy.home.stepsTitle}</h2>
            <p>{copy.home.stepsBody}</p>
          </div>
        </div>
        <ol className="steps-grid">
          <li>
            <span className="step-index">01</span>
            <Search size={20} aria-hidden="true" />
            <b>{copy.home.step1Title}</b>
            <small>{copy.home.step1Body}</small>
          </li>
          <li>
            <span className="step-index">02</span>
            <MapPin size={20} aria-hidden="true" />
            <b>{copy.home.step2Title}</b>
            <small>{copy.home.step2Body}</small>
          </li>
          <li>
            <span className="step-index">03</span>
            <PhoneCall size={20} aria-hidden="true" />
            <b>{copy.home.step3Title}</b>
            <small>{copy.home.step3Body}</small>
          </li>
          <li>
            <span className="step-index">04</span>
            <PackageCheck size={20} aria-hidden="true" />
            <b>{copy.home.step4Title}</b>
            <small>{copy.home.step4Body}</small>
          </li>
        </ol>
      </section>

      <section className="home-section delivery-home" id="livraison" aria-labelledby="delivery-title">
        <div className="delivery-home-copy">
          <div className="eyebrow">{t.home.deliveryEyebrow}</div>
          <h2 id="delivery-title">{t.home.deliveryTitle}</h2>
          <p>{copy.pages.deliveryBody}</p>
          <div className="delivery-stats">
            <div>
              <b>{coveredWilayas > 0 ? formatNumber(coveredWilayas, locale) : "—"}</b>
              <small>{copy.home.deliveryStatWilayas}</small>
            </div>
            <div>
              <b>{minFee !== null ? formatDzd(minFee, locale) : "—"}</b>
              <small>{copy.home.deliveryStatFee}</small>
            </div>
            <div>
              <b>{maxDays > 0 ? `1–${maxDays}` : "—"}</b>
              <small>
                {copy.home.deliveryStatTime} · {copy.common.days}
              </small>
            </div>
            <div>
              <b>{copy.home.deliveryStatPayment}</b>
              <small>{copy.home.heroPoint2}</small>
            </div>
          </div>
          <Link href="/delivery" className="button button-outline">
            {copy.home.deliveryCta} <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <div className="delivery-home-panel">
          <h3>{copy.pages.deliveryTableTitle}</h3>
          {bands.length > 0 ? (
            <div className="delivery-zones" role="table" aria-label={copy.pages.deliveryTableTitle}>
              <div className="delivery-zone-row delivery-zone-head" role="row">
                <span role="columnheader">{t.home.deliveryZoneColZone}</span>
                <span role="columnheader">{t.home.deliveryZoneColFee}</span>
                <span role="columnheader">{t.home.deliveryZoneColTime}</span>
              </div>
              {bands.map((zone) => (
                <div className="delivery-zone-row" role="row" key={zone.id}>
                  <span role="cell">{zone.name}</span>
                  <span role="cell" className="mono">
                    {formatDzd(zone.fee_dzd, locale)}
                  </span>
                  <span role="cell">
                    {zone.estimated_days_min ?? 0}–{zone.estimated_days_max ?? "?"}{" "}
                    {copy.common.days}
                  </span>
                </div>
              ))}
            </div>
          ) : null}
          <p className="delivery-note">{copy.pages.deliveryNote}</p>
          {preview ? <span className="demo-badge">{copy.home.deliveryPreviewNote}</span> : null}
        </div>
      </section>

      <section className="home-section safety-section" id="engagements" aria-labelledby="safety-title">
        <div className="safety-intro">
          <div className="eyebrow">{copy.home.safetyEyebrow}</div>
          <h2 id="safety-title">{copy.home.safetyTitle}</h2>
          <p>{copy.home.safetyBody}</p>
        </div>
        <div className="safety-cards">
          <div>
            <ClipboardCheck size={22} aria-hidden="true" />
            <b>{copy.home.safety1Title}</b>
            <small>{copy.home.safety1Body}</small>
          </div>
          <div>
            <PackageCheck size={22} aria-hidden="true" />
            <b>{copy.home.safety2Title}</b>
            <small>{copy.home.safety2Body}</small>
          </div>
          <div>
            <LockKeyhole size={22} aria-hidden="true" />
            <b>{copy.home.safety3Title}</b>
            <small>{copy.home.safety3Body}</small>
          </div>
        </div>
      </section>

      <section className="home-section faq-section" id="faq" aria-labelledby="faq-title">
        <div className="faq-intro">
          <div className="eyebrow">{copy.home.faqEyebrow}</div>
          <h2 id="faq-title">{copy.home.faqTitle}</h2>
          <p>{copy.home.faqBody}</p>
          <Link href="/contact" className="text-link">
            {copy.home.faqMore} <ArrowRight size={15} aria-hidden="true" />
          </Link>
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

      <section className="home-callout">
        <div>
          <div className="eyebrow light">{copy.home.calloutEyebrow}</div>
          <h2>{copy.home.calloutTitle}</h2>
          <p>{copy.home.calloutBody}</p>
          <div className="home-callout-actions">
            <Link href="/shop" className="button button-light">
              {copy.home.calloutCta} <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link href="/contact" className="text-link light">
              {copy.mega.helpCta}
            </Link>
          </div>
        </div>
        <div className="callout-seal" aria-hidden="true">
          <HeartPulse size={42} />
          <span>DAWACARE</span>
          <small>VOTRE SANTÉ, NOTRE PRIORITÉ</small>
        </div>
      </section>
    </div>
  );
}
