import Image from "next/image";
import Link from "next/link";
import { AlertTriangle, Package, Plus, Search } from "lucide-react";

import { requireAdminPage } from "@/lib/admin/guard";
import { adminDate, adminMoney } from "@/lib/admin/labels";
import { getAdminProducts, getCatalogueOptions } from "@/lib/admin/queries";
import { productStatusLabels } from "@/lib/admin/labels";

export const metadata = { title: "Catalogue" };

const STATUS_TONE: Record<string, string> = {
  active: "success",
  draft: "neutral",
  archived: "danger"
};

export default async function AdminProductsPage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdminPage("catalogue.view");
  const params = await searchParams;
  const search = typeof params.q === "string" ? params.q.trim().slice(0, 80) : "";
  const status = typeof params.status === "string" ? params.status.slice(0, 20) : "";
  const categoryId =
    typeof params.category === "string" && /^[0-9a-f-]{36}$/i.test(params.category)
      ? params.category
      : "";
  const rawPage = Number(typeof params.page === "string" ? params.page : "1");
  const page = Number.isFinite(rawPage) && rawPage > 0 ? Math.floor(rawPage) : 1;

  const [result, options] = await Promise.all([
    getAdminProducts({ search, status, categoryId, page, pageSize: 25 }),
    getCatalogueOptions()
  ]);
  const totalPages = result.ok ? Math.max(1, Math.ceil(result.data.total / 25)) : 1;
  const categories = options.ok ? options.data.categories : [];

  function href(target: number) {
    const query = new URLSearchParams();
    if (search) query.set("q", search);
    if (status) query.set("status", status);
    if (categoryId) query.set("category", categoryId);
    if (target > 1) query.set("page", String(target));
    const value = query.toString();
    return value ? `/admin/products?${value}` : "/admin/products";
  }

  return (
    <>
      <div className="admin-section-heading">
        <div>
          <h1>Catalogue</h1>
          <p>
            {result.ok
              ? `${result.data.total} produit${result.data.total > 1 ? "s" : ""} référencé${result.data.total > 1 ? "s" : ""}.`
              : "Produits, prix et disponibilité."}
          </p>
        </div>
        <Link href="/admin/products/new" className="button button-dark button-sm">
          <Plus size={14} aria-hidden="true" /> Nouveau produit
        </Link>
      </div>

      <div className="admin-toolbar">
        <form action="/admin/products" method="get" role="search" className="search">
          <label className="sr-only" htmlFor="admin-products-search">
            Rechercher un produit
          </label>
          <Search size={15} aria-hidden="true" />
          <input
            id="admin-products-search"
            type="search"
            name="q"
            defaultValue={search}
            maxLength={80}
            placeholder="Nom ou SKU…"
          />
          <select name="status" defaultValue={status} aria-label="Filtrer par statut">
            <option value="">Tous statuts</option>
            <option value="active">Actifs</option>
            <option value="draft">Brouillons</option>
            <option value="archived">Archivés</option>
          </select>
          <select name="category" defaultValue={categoryId} aria-label="Filtrer par catégorie">
            <option value="">Toutes catégories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name_fr}
              </option>
            ))}
          </select>
          <button type="submit" className="button button-outline button-sm">
            Filtrer
          </button>
        </form>
      </div>

      {!result.ok ? (
        <div className="notice notice-error" role="alert">
          <AlertTriangle size={16} aria-hidden="true" />
          <div>
            <strong>Catalogue indisponible</strong>
            {result.message}
          </div>
        </div>
      ) : result.data.products.length === 0 ? (
        <div className="admin-section">
          <div className="admin-empty">
            <Package size={26} aria-hidden="true" />
            <b>Aucun produit</b>
            <span>
              {search || status || categoryId
                ? "Aucun résultat pour ces filtres."
                : "Créez votre premier produit. Aucun produit de démonstration n’est fourni."}
            </span>
            <Link href="/admin/products/new" className="button button-outline button-sm">
              Créer un produit
            </Link>
          </div>
        </div>
      ) : (
        <section className="admin-section">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Produit</th>
                  <th>Catégorie</th>
                  <th>Statut</th>
                  <th className="num">Prix</th>
                  <th className="num">Disponible</th>
                  <th>En ligne</th>
                  <th>Mise à jour</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {result.data.products.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div className="admin-product-cell">
                        <span className="admin-product-thumb">
                          {product.image_url ? (
                            <Image
                              src={product.image_url}
                              alt=""
                              width={44}
                              height={44}
                              style={{ objectFit: "cover" }}
                            />
                          ) : (
                            <Package size={17} aria-hidden="true" />
                          )}
                        </span>
                        <span>
                          <Link href={`/admin/products/${product.id}`} className="primary">
                            {product.name_fr}
                          </Link>
                          <span className="sub">
                            {product.sku}
                            {product.brand_name ? ` · ${product.brand_name}` : ""}
                          </span>
                        </span>
                      </div>
                    </td>
                    <td>{product.category_name || "—"}</td>
                    <td>
                      <span className={`badge badge-${STATUS_TONE[product.status] ?? "neutral"}`}>
                        {productStatusLabels[product.status]}
                      </span>
                    </td>
                    <td className="num">{adminMoney(product.price_dzd)}</td>
                    <td className="num">
                      {product.available_quantity}
                      {product.available_quantity <= product.low_stock_threshold ? (
                        <span className="sub">stock bas</span>
                      ) : null}
                    </td>
                    <td>{product.is_online_sellable ? "Oui" : "Non"}</td>
                    <td>{adminDate(product.updated_at)}</td>
                    <td className="actions">
                      <Link href={`/admin/products/${product.id}`}>Modifier</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 ? (
            <div className="admin-pagination">
              {page > 1 ? <Link href={href(page - 1)}>‹ Précédent</Link> : <span>‹ Précédent</span>}
              <span>
                Page {page} / {totalPages}
              </span>
              {page < totalPages ? (
                <Link href={href(page + 1)}>Suivant ›</Link>
              ) : (
                <span>Suivant ›</span>
              )}
            </div>
          ) : null}
        </section>
      )}
    </>
  );
}
