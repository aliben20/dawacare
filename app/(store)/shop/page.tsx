import type { Metadata } from "next";
import Link from "next/link";
import { PackageSearch, Search, SlidersHorizontal } from "lucide-react";

import { ProductCard } from "@/components/store/product-card";
import { formatNumber } from "@/lib/format";
import { getDictionary } from "@/lib/i18n/server";
import { localizeField } from "@/lib/i18n/localize";
import { getStorefrontCopy } from "@/lib/i18n/storefront";
import { getStorefrontCategories, searchStorefrontProducts } from "@/lib/storefront/queries";

export const metadata: Metadata = {
  title: "La boutique",
  description: "Catalogue DAWACARE — parapharmacie et produits de santé disponibles en ligne."
};

const PAGE_SIZE = 12;
const SORTS = ["featured", "newest", "price_asc", "price_desc"] as const;
type Sort = (typeof SORTS)[number];

function asString(value: string | string[] | undefined, max = 120) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

function asPrice(value: string | string[] | undefined) {
  const raw = asString(value, 10);
  if (!raw) return undefined;
  const price = Number(raw);
  return Number.isFinite(price) && price >= 0 ? Math.floor(price) : undefined;
}

export default async function ShopPage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const { locale, t } = await getDictionary();
  const copy = getStorefrontCopy(locale);
  const query = asString(params.q);
  const category = asString(params.category, 80);
  const inStock = asString(params.stock, 4) === "1";
  const offersOnly = asString(params.featured, 5) === "true";
  const minPrice = asPrice(params.minPrice);
  const maxPrice = asPrice(params.maxPrice);
  const sortParam = asString(params.sort, 20);
  const sort: Sort = SORTS.includes(sortParam as Sort) ? (sortParam as Sort) : "featured";
  const rawPage = Number(asString(params.page, 6));
  const page = Number.isFinite(rawPage) && rawPage > 0 ? Math.floor(rawPage) : 1;

  const [categoriesResult, productsResult] = await Promise.all([
    getStorefrontCategories(),
    searchStorefrontProducts({
      search: query || undefined,
      categorySlug: category || undefined,
      featured: offersOnly || undefined,
      inStock: inStock || undefined,
      minPrice,
      maxPrice,
      sort,
      limit: PAGE_SIZE,
      offset: (page - 1) * PAGE_SIZE
    })
  ]);

  const categories = categoriesResult.status === "ok" ? categoriesResult.data : [];
  const activeCategory = categories.find((entry) => entry.slug === category);

  function hrefWith(
    overrides: Record<string, string | number | boolean | undefined>,
    options: { keepPage?: boolean } = {}
  ) {
    const search = new URLSearchParams();
    const values: Record<string, string | number | boolean | undefined> = {
      q: query || undefined,
      category: category || undefined,
      featured: offersOnly ? "true" : undefined,
      stock: inStock ? "1" : undefined,
      minPrice,
      maxPrice,
      sort: sort !== "featured" ? sort : undefined,
      page: options.keepPage && page > 1 ? page : undefined,
      ...overrides
    };
    for (const [key, value] of Object.entries(values)) {
      if (value === undefined || value === false || value === "") continue;
      search.set(key, String(value));
    }
    const string = search.toString();
    return string ? `/shop?${string}` : "/shop";
  }

  const total = productsResult.status === "ok" ? productsResult.data.total : 0;
  const products = productsResult.status === "ok" ? productsResult.data.products : [];
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const hasFilters = Boolean(query || category || offersOnly || inStock || minPrice || maxPrice);
  const pageTitle = activeCategory
    ? localizeField(activeCategory, "name", locale)
    : offersOnly
      ? copy.shop.offersTitle
      : t.shop.title;
  const pageBody = activeCategory
    ? localizeField(activeCategory, "description", locale) || t.shop.body
    : offersOnly
      ? copy.shop.offersBody
      : t.shop.body;
  const activeSortLabel =
    sort === "newest"
      ? copy.shop.sortNewest
      : sort === "price_asc"
        ? copy.shop.sortPriceAsc
        : sort === "price_desc"
          ? copy.shop.sortPriceDesc
          : copy.shop.sortFeatured;

  return (
    <div className="shop-page">
      <div className="page-intro">
        <div className="eyebrow">
          <span aria-hidden="true" /> {t.shop.eyebrow}
        </div>
        <h1>{pageTitle}</h1>
        <p>{pageBody}</p>
      </div>

      <div className="store-container">
        <form action="/shop" method="get" className="shop-search-row" role="search">
          <div className="search-field">
            <Search size={17} aria-hidden="true" />
            <label className="sr-only" htmlFor="shop-search">
              {t.common.search}
            </label>
            <input
              id="shop-search"
              type="search"
              name="q"
              defaultValue={query}
              placeholder={t.shop.searchPlaceholder}
              maxLength={120}
            />
          </div>
          {category ? <input type="hidden" name="category" value={category} /> : null}
          {offersOnly ? <input type="hidden" name="featured" value="true" /> : null}
          {inStock ? <input type="hidden" name="stock" value="1" /> : null}
          {minPrice !== undefined ? (
            <input type="hidden" name="minPrice" value={String(minPrice)} />
          ) : null}
          {maxPrice !== undefined ? (
            <input type="hidden" name="maxPrice" value={String(maxPrice)} />
          ) : null}
          {sort !== "featured" ? <input type="hidden" name="sort" value={sort} /> : null}
          <button type="submit" className="button button-dark">
            {t.common.search}
          </button>
        </form>

        <form action="/shop" method="get" className="shop-layout">
          {query ? <input type="hidden" name="q" value={query} /> : null}
          {category ? <input type="hidden" name="category" value={category} /> : null}
          {offersOnly ? <input type="hidden" name="featured" value="true" /> : null}

          <details className="shop-filter-details" open>
            <summary>
              <SlidersHorizontal size={16} aria-hidden="true" />
              {copy.shop.refine}
            </summary>

            <aside className="shop-filter-panel">
              <div className="filter-block">
                <h2>{copy.shop.categories}</h2>
                <nav aria-label={copy.shop.categories}>
                  <Link
                    href={hrefWith({ category: undefined })}
                    className={!category ? "filter-link active" : "filter-link"}
                    aria-current={!category ? "page" : undefined}
                  >
                    {copy.shop.allCategories}
                  </Link>
                  {categories.map((entry) => (
                    <Link
                      key={entry.id}
                      href={hrefWith({ category: entry.slug })}
                      className={entry.slug === category ? "filter-link active" : "filter-link"}
                      aria-current={entry.slug === category ? "page" : undefined}
                    >
                      {localizeField(entry, "name", locale)}
                      <span>{formatNumber(entry.product_count, locale)}</span>
                    </Link>
                  ))}
                </nav>
              </div>

              <div className="filter-block">
                <h2>{copy.shop.priceRange}</h2>
                <div className="filter-price-row">
                  <label>
                    <span>{copy.shop.minPrice}</span>
                    <input
                      type="number"
                      name="minPrice"
                      min={0}
                      step={50}
                      inputMode="numeric"
                      defaultValue={minPrice ?? ""}
                      placeholder="0"
                    />
                  </label>
                  <span aria-hidden="true">—</span>
                  <label>
                    <span>{copy.shop.maxPrice}</span>
                    <input
                      type="number"
                      name="maxPrice"
                      min={0}
                      step={50}
                      inputMode="numeric"
                      defaultValue={maxPrice ?? ""}
                      placeholder="5000"
                    />
                  </label>
                </div>
              </div>

              <div className="filter-block">
                <h2>{copy.shop.availability}</h2>
                <label className="filter-check">
                  <input type="checkbox" name="stock" value="1" defaultChecked={inStock} />
                  <span>{copy.shop.inStockOnly}</span>
                </label>
              </div>

              <div className="filter-actions">
                <button type="submit" className="button button-dark">
                  {copy.shop.applyFilters}
                </button>
                <Link href="/shop" className="text-link small">
                  {copy.shop.clear}
                </Link>
              </div>
            </aside>
          </details>

          <section className="shop-results">
            <div className="shop-results-head">
              <p>
                <b>{formatNumber(total, locale)}</b> {copy.shop.results}
              </p>
              <label className="shop-sort">
                <span>{copy.shop.sort}</span>
                <select name="sort" defaultValue={sort} aria-label={copy.shop.sort}>
                  <option value="featured">{copy.shop.sortFeatured}</option>
                  <option value="newest">{copy.shop.sortNewest}</option>
                  <option value="price_asc">{copy.shop.sortPriceAsc}</option>
                  <option value="price_desc">{copy.shop.sortPriceDesc}</option>
                </select>
              </label>
              <button type="submit" className="button button-outline button-sm shop-sort-apply">
                {copy.shop.apply}
              </button>
            </div>

            {productsResult.status === "unconfigured" || productsResult.status === "error" ? (
              <div className="catalog-state">
                <span className="empty-icon" aria-hidden="true">
                  <PackageSearch size={26} />
                </span>
                <h2>{t.shop.unavailableTitle}</h2>
                <p>
                  {productsResult.status === "unconfigured"
                    ? t.shop.unavailableBody
                    : productsResult.message === "DATABASE_NOT_READY"
                      ? t.errors.database
                      : t.errors.generic}
                </p>
                <Link href="/" className="button button-outline">
                  {t.common.home}
                </Link>
              </div>
            ) : products.length === 0 ? (
              <div className="catalog-state">
                <span className="empty-icon" aria-hidden="true">
                  <PackageSearch size={26} />
                </span>
                <h2>{hasFilters ? t.shop.noResultsTitle : t.shop.emptyTitle}</h2>
                <p>{hasFilters ? t.shop.noResultsBody : t.shop.emptyBody}</p>
                {hasFilters ? (
                  <Link href="/shop" className="button button-outline">
                    {copy.shop.clear}
                  </Link>
                ) : null}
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
                      <Link href={hrefWith({ page: page - 1 })} rel="prev">
                        ‹
                      </Link>
                    ) : (
                      <span aria-disabled="true">‹</span>
                    )}
                    <span aria-current="page">
                      {page} / {totalPages}
                    </span>
                    {page < totalPages ? (
                      <Link href={hrefWith({ page: page + 1 })} rel="next">
                        ›
                      </Link>
                    ) : (
                      <span aria-disabled="true">›</span>
                    )}
                  </nav>
                ) : null}
              </>
            )}

            <p className="shop-sort-note">
              {copy.shop.sort}: {activeSortLabel}
            </p>
          </section>
        </form>
      </div>
    </div>
  );
}
