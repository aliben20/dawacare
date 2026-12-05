import Image from "next/image";
import Link from "next/link";
import { Pill } from "lucide-react";
import { useSyncExternalStore } from "react";

import { AddToCartButton } from "@/components/store/add-to-cart-button";
import { formatDzd } from "@/lib/format";
import type { Dictionary } from "@/lib/i18n/dictionary";
import { localizeField } from "@/lib/i18n/localize";
import type { Locale, StorefrontProduct } from "@/lib/types";

const badgeCopy: Record<Locale, { featured: string; recent: string }> = {
  fr: { featured: "Sélection", recent: "Nouveau" },
  ar: { featured: "مختار", recent: "جديد" },
  en: { featured: "Featured", recent: "New" }
};

export function ProductCard({
  product,
  locale,
  t
}: {
  product: StorefrontProduct;
  locale: Locale;
  t: Dictionary;
}) {
  const name = localizeField(product, "name", locale);
  const category = localizeField(product, "category_name", locale);
  const description = localizeField(product, "short_description", locale);
  const createdAt = new Date(product.created_at).getTime();
  const now = useSyncExternalStore(
    () => () => {},
    () => Date.now()
  );
  const isRecent = Number.isFinite(createdAt) && now - createdAt <= 30 * 24 * 60 * 60 * 1000;
  const merchandisingBadge = product.is_featured
    ? badgeCopy[locale].featured
    : isRecent
      ? badgeCopy[locale].recent
      : null;

  return (
    <article className="product-card">
      <Link
        href={`/product/${product.slug}`}
        className="product-media"
        aria-label={name}
        tabIndex={-1}
      >
        {product.image_url && product.image_url !== "image" && (product.image_url.startsWith("/") || product.image_url.startsWith("https://") || product.image_url.startsWith("http://")) ? (
          <Image
            src={product.image_url}
            alt={product.image_alt || name}
            fill
            sizes="(max-width: 720px) 50vw, (max-width: 1100px) 33vw, 25vw"
            style={{ objectFit: "cover" }}
          />
        ) : (
          <span className="product-media-placeholder" aria-hidden="true">
            <Pill size={30} strokeWidth={1.3} />
          </span>
        )}
        {merchandisingBadge ? (
          <span className={`product-badge ${product.is_featured ? "featured" : "recent"}`}>
            {merchandisingBadge}
          </span>
        ) : null}
        <span className={`product-stock ${product.in_stock ? "" : "low"}`}>
          {product.in_stock ? t.shop.inStock : t.shop.outOfStock}
        </span>
      </Link>
      <div className="product-body">
        <span className="product-category">{category}</span>
        <h3 className="product-name">
          <Link href={`/product/${product.slug}`}>{name}</Link>
        </h3>
        {product.brand_name ? (
          <span className="product-brand">{product.brand_name}</span>
        ) : null}
        {description ? <p className="product-description">{description}</p> : null}
        <div className="product-bottom">
          <span className="product-price">{formatDzd(product.price_dzd, locale)}</span>
          <Link href={`/product/${product.slug}`} className="text-link small">
            {t.shop.viewProduct}
          </Link>
        </div>
      </div>
      <div className="product-actions">
        <AddToCartButton
          product={{
            id: product.id,
            slug: product.slug,
            price_dzd: product.price_dzd,
            image_url: product.image_url,
            in_stock: product.in_stock,
            displayName: name
          }}
          addLabel={t.product.addToCart}
          addedLabel={t.product.added}
          outOfStockLabel={t.shop.outOfStock}
        />
      </div>
    </article>
  );
}
