import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ChevronRight, PackageSearch, Sparkles } from "lucide-react";

import { ProductCard } from "@/components/store/product-card";
import { formatNumber } from "@/lib/format";
import { getDictionary } from "@/lib/i18n/server";
import { localizeField } from "@/lib/i18n/localize";
import { getStorefrontCopy } from "@/lib/i18n/storefront";
import {
  getStorefrontCategories,
  searchStorefrontProducts
} from "@/lib/storefront/queries";

const PAGE_SIZE = 12;

function asString(value: string | string[] | undefined, max = 80) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const result = await getStorefrontCategories();
  const category =
    result.status === "ok" ? result.data.find((entry) => entry.slug === slug) : undefined;
  if (!category) return { title: "Catégorie" };
  return {
    title: category.name_fr,
    description: category.description_fr ?? undefined
  };
}

export default async function CategoryPage({
  params,
  searchParams
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const { locale, t } = await getDictionary();
  const copy = getStorefrontCopy(locale);
  const rawPage = Number(asString(query.page, 6));
  const page = Number.isFinite(rawPage) && rawPage > 0 ? Math.floor(rawPage) : 1;

  const categoriesResult = await getStorefrontCategories();
  const categories = categoriesResult.status === "ok" ? categoriesResult.data : [];
  const category = categories.find((entry) => entry.slug === slug);
  if (!category) notFound();

  const productsResult = await searchStorefrontProducts({
    categorySlug: slug,
    limit: PAGE_SIZE,
    offset: (page - 1) * PAGE_SIZE
  });
  const products = productsResult.status === "ok" ? productsResult.data.products : [];
  const total = productsResult.status === "ok" ? productsResult.data.total : 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const name = localizeField(category, "name", locale);
  const description = localizeField(category, "description", locale);
  const siblings = categories.filter((entry) => entry.slug !== slug).slice(0, 5);

  function pageHref(target: number) {
    return target > 1
      ? `/category/${slug}?page=${target}`
      : `/category/${slug}`;
  }

  return (
    <div className="category-page">
      <div className="store-container">
        <nav className="breadcrumbs" aria-label={copy.category.breadcrumb}>
          <Link href="/">{t.common.home}</Link>
          <ChevronRight size={12} aria-hidden="true" />
          <Link href="/shop">{t.shop.title}</Link>
          <ChevronRight size={12} aria-hidden="true" />
          <span aria-current="page">{name}</span>
        </nav>
      </div>

      <header className="category-hero">
        <div className="category-hero-copy">
          <div className="eyebrow">
            <span aria-hidden="true" /> {copy.home.categoriesEyebrow}
          </div>
          <h1>{name}</h1>
          {description ? <p>{description}</p> : null}
          <span className="category-hero-count">
            {formatNumber(total, locale)} {copy.common.products}
          </span>
        </div>
        <div className="category-hero-media">
          {category.image_url ? (
            <Image
              src={category.image_url}
              alt=""
              fill
              priority
              sizes="(max-width: 900px) 100vw, 52vw"
              style={{ objectFit: "cover" }}
            />
          ) : (
            <span className="category-hero-fallback" aria-hidden="true">
              <Sparkles size={56} strokeWidth={1.1} />
            </span>
          )}
          <span className="category-hero-shade" aria-hidden="true" />
        </div>
      </header>

      <div className="store-container category-body">
        <div className="category-toolbar">
          <p>
            {formatNumber(total, locale)} {copy.shop.results}
          </p>
          <Link href="/shop" className="text-link">
            {copy.category.viewAll} <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        {productsResult.status === "error" || productsResult.status === "unconfigured" ? (
          <div className="catalog-state">
            <span className="empty-icon" aria-hidden="true">
              <PackageSearch size={26} />
            </span>
            <h2>{t.shop.unavailableTitle}</h2>
            <p>{t.shop.unavailableBody}</p>
            <Link href="/shop" className="button button-outline">
              {copy.category.viewAll}
            </Link>
          </div>
        ) : products.length === 0 ? (
          <div className="catalog-state">
            <span className="empty-icon" aria-hidden="true">
              <PackageSearch size={26} />
            </span>
            <h2>{copy.category.empty}</h2>
            <p>{t.shop.emptyBody}</p>
            <Link href="/shop" className="button button-outline">
              {copy.category.viewAll}
            </Link>
          </div>
        ) : (
          <>
            <div className="product-grid">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} locale={locale} t={t} />
              ))}
            </div>

            {totalPages > 1 ? (
              <nav className="pagination" aria-label="Pagination">
                {page > 1 ? (
                  <Link href={pageHref(page - 1)} rel="prev">
                    ‹
                  </Link>
                ) : (
                  <span aria-disabled="true">‹</span>
                )}
                <span aria-current="page">
                  {page} / {totalPages}
                </span>
                {page < totalPages ? (
                  <Link href={pageHref(page + 1)} rel="next">
                    ›
                  </Link>
                ) : (
                  <span aria-disabled="true">›</span>
                )}
              </nav>
            ) : null}
          </>
        )}

        {siblings.length > 0 ? (
          <section className="category-siblings" aria-labelledby="siblings-title">
            <h2 id="siblings-title">{copy.home.categoriesTitle}</h2>
            <div>
              {siblings.map((entry) => (
                <Link key={entry.id} href={`/category/${entry.slug}`}>
                  {localizeField(entry, "name", locale)}
                  <ArrowRight size={13} aria-hidden="true" />
                </Link>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
