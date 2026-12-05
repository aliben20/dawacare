import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { ChevronRight, Info, PackageSearch, Pill, ShieldCheck, Truck } from "lucide-react";

import { ProductCard } from "@/components/store/product-card";
import { ProductPurchase } from "@/components/store/product-purchase";
import { ProductStructuredData } from "@/components/store/product-structured-data";
import { formatDzd } from "@/lib/format";
import { getDictionary, getLocale } from "@/lib/i18n/server";
import { localizeField } from "@/lib/i18n/localize";
import { getRelatedProducts, getStorefrontProduct } from "@/lib/storefront/queries";

export async function generateMetadata({
  params
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const locale = await getLocale();
  const result = await getStorefrontProduct(slug);
  if (result.status !== "ok" || !result.data) return { title: "Produit" };
  const product = result.data;
  const title = localizeField(product, "name", locale);
  const description =
    localizeField(product, "short_description", locale) ||
    localizeField(product, "description", locale) ||
    undefined;
  const images = product.image_url ? [{ url: product.image_url, alt: product.image_alt || title }] : [];

  return {
    title,
    description,
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: {
      type: "website",
      title,
      description,
      url: `/product/${product.slug}`,
      images
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: product.image_url ? [product.image_url] : undefined
    }
  };
}

export default async function ProductPage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ locale, t }, headerStore, result] = await Promise.all([
    getDictionary(),
    headers(),
    getStorefrontProduct(slug)
  ]);

  if (result.status === "unconfigured" || result.status === "error") {
    return (
      <div className="store-container">
        <div className="catalog-state">
          <span className="empty-icon" aria-hidden="true">
            <PackageSearch size={26} />
          </span>
          <h1>{t.shop.unavailableTitle}</h1>
          <p>
            {result.status === "unconfigured" ? t.shop.unavailableBody : t.errors.database}
          </p>
          <Link href="/shop" className="button button-outline">
            {t.product.back}
          </Link>
        </div>
      </div>
    );
  }

  if (!result.data) notFound();

  const product = result.data;
  const name = localizeField(product, "name", locale);
  const category = localizeField(product, "category_name", locale);
  const description = localizeField(product, "description", locale);
  const shortDescription = localizeField(product, "short_description", locale);
  const related = await getRelatedProducts(product.category_slug, product.id);
  const breadcrumbLabel =
    locale === "ar" ? "مسار التصفح" : locale === "en" ? "Breadcrumb" : "Fil d’Ariane";
  const nonce = headerStore.get("x-nonce") ?? undefined;

  return (
    <>
      <ProductStructuredData
        product={product}
        name={name}
        description={shortDescription || description}
        locale={locale}
        nonce={nonce}
      />
      <div className="store-container">
        <nav className="breadcrumbs" aria-label={breadcrumbLabel}>
          <Link href="/">{t.common.home}</Link>
          <ChevronRight size={12} className="directional-icon" aria-hidden="true" />
          <Link href="/shop">{t.shop.title}</Link>
          <ChevronRight size={12} className="directional-icon" aria-hidden="true" />
          <Link href={`/shop?category=${encodeURIComponent(product.category_slug)}`}>
            {category}
          </Link>
          <ChevronRight size={12} className="directional-icon" aria-hidden="true" />
          <span aria-current="page">{name}</span>
        </nav>

        <div className="product-detail">
          <div className="product-gallery">
            {product.image_url ? (
              <Image
                src={product.image_url}
                alt={product.image_alt || name}
                fill
                priority
                sizes="(max-width: 900px) 100vw, 50vw"
                style={{ objectFit: "cover" }}
              />
            ) : (
              <span className="product-gallery-placeholder" aria-hidden="true">
                <Pill size={64} strokeWidth={1.1} />
              </span>
            )}
          </div>

          <div className="product-info">
            <span className="product-category">{category}</span>
            <h1>{name}</h1>
            {product.brand_name ? <p className="product-brand">{product.brand_name}</p> : null}
            <div className="product-price-lg">{formatDzd(product.price_dzd, locale)}</div>
            <p className="small muted" style={{ margin: 0 }}>
              {t.product.priceNote}
            </p>
            {shortDescription ? <p className="product-desc">{shortDescription}</p> : null}

            <ProductPurchase
              product={product}
              displayName={name}
              addLabel={t.product.addToCart}
              addedLabel={t.product.added}
              outOfStockLabel={t.product.outOfStock}
              viewCartLabel={t.cart.title}
              t={{ quantity: t.product.quantity }}
            />

            {!product.in_stock ? (
              <div className="notice notice-warning" style={{ marginTop: 16 }}>
                <Info size={16} aria-hidden="true" />
                <div>{t.product.outOfStockBody}</div>
              </div>
            ) : null}

            <div className="product-meta">
              <div className="product-meta-row">
                <span>{t.product.availability}</span>
                <span className={`badge ${product.in_stock ? "badge-success" : "badge-danger"}`}>
                  {product.in_stock ? t.shop.inStock : t.shop.outOfStock}
                </span>
              </div>
              <div className="product-meta-row">
                <span>{t.product.category}</span>
                <span>{category}</span>
              </div>
              {product.brand_name ? (
                <div className="product-meta-row">
                  <span>{t.product.brand}</span>
                  <span>{product.brand_name}</span>
                </div>
              ) : null}
              <div className="product-meta-row">
                <span>{t.product.regulatory}</span>
                <span>{t.regulatory[product.regulatory_class]}</span>
              </div>
            </div>

            {description ? (
              <section aria-labelledby="product-details-title">
                <h2 id="product-details-title" style={{ fontSize: 16, marginBottom: 8 }}>
                  {t.product.details}
                </h2>
                <p className="product-desc" style={{ whiteSpace: "pre-line", marginTop: 0 }}>
                  {description}
                </p>
              </section>
            ) : null}

            <div className="notice notice-info">
              <Truck size={16} aria-hidden="true" />
              <div>
                <strong>{t.product.deliveryTitle}</strong>
                {t.product.deliveryBody}
              </div>
            </div>
            <p className="product-policy">
              <ShieldCheck size={13} aria-hidden="true" style={{ verticalAlign: "-2px" }} />{" "}
              {t.product.prescriptionBody}
            </p>
          </div>
        </div>

        {related.length > 0 ? (
          <section className="related-products" aria-labelledby="related-title">
            <div className="section-title">
              <div>
                <div className="eyebrow">{t.shop.category}</div>
                <h2 id="related-title">{t.product.related}</h2>
              </div>
            </div>
            <div className="product-grid">
              {related.map((entry) => (
                <ProductCard key={entry.id} product={entry} locale={locale} t={t} />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </>
  );
}
