import { siteUrl } from "@/lib/env";
import type { Locale, StorefrontProduct } from "@/lib/types";

function safeJson(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export function ProductStructuredData({
  product,
  name,
  description,
  locale,
  nonce
}: {
  product: StorefrontProduct;
  name: string;
  description: string;
  locale: Locale;
  nonce?: string;
}) {
  const image = product.image_url
    ? product.image_url.startsWith("http")
      ? product.image_url
      : `${siteUrl}${product.image_url}`
    : undefined;

  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    description: description || undefined,
    image,
    sku: product.id,
    brand: product.brand_name
      ? { "@type": "Brand", name: product.brand_name }
      : undefined,
    category: product.category_name_fr,
    inLanguage: locale,
    offers: {
      "@type": "Offer",
      url: `${siteUrl}/product/${encodeURIComponent(product.slug)}`,
      priceCurrency: "DZD",
      price: product.price_dzd,
      availability: product.in_stock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition"
    }
  };

  return (
    <script
      nonce={nonce}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJson(data) }}
    />
  );
}
