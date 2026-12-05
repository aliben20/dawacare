import type { MetadataRoute } from "next";

import { siteUrl } from "@/lib/env";
import {
  getStorefrontCategories,
  searchStorefrontProducts
} from "@/lib/storefront/queries";

export const revalidate = 3600;

const staticPages = [
  { path: "", priority: 1, changeFrequency: "daily" as const },
  { path: "/shop", priority: 0.9, changeFrequency: "daily" as const },
  { path: "/delivery", priority: 0.6, changeFrequency: "weekly" as const },
  { path: "/contact", priority: 0.5, changeFrequency: "monthly" as const },
  { path: "/legal", priority: 0.3, changeFrequency: "yearly" as const }
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const [categoriesResult, productsResult] = await Promise.all([
    getStorefrontCategories(),
    searchStorefrontProducts({ sort: "newest", limit: 48, offset: 0 })
  ]);

  const categories = categoriesResult.status === "ok" ? categoriesResult.data : [];
  const products = productsResult.status === "ok" ? productsResult.data.products : [];

  return [
    ...staticPages.map((page) => ({
      url: `${siteUrl}${page.path}`,
      lastModified: now,
      changeFrequency: page.changeFrequency,
      priority: page.priority
    })),
    ...categories.map((category) => ({
      url: `${siteUrl}/shop?category=${encodeURIComponent(category.slug)}`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.7
    })),
    ...products.map((product) => ({
      url: `${siteUrl}/product/${encodeURIComponent(product.slug)}`,
      lastModified: product.created_at ? new Date(product.created_at) : now,
      changeFrequency: "weekly" as const,
      priority: product.is_featured ? 0.8 : 0.6,
      images: product.image_url ? [product.image_url] : undefined
    }))
  ];
}
