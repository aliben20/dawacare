import Link from "next/link";
import { AlertTriangle, Boxes } from "lucide-react";

import { ProductForm } from "@/components/admin/product-form";
import { requireAdminPage } from "@/lib/admin/guard";
import { adminDateTime, adminMoney } from "@/lib/admin/labels";
import { getAdminProductDetail, getCatalogueOptions } from "@/lib/admin/queries";

export const metadata = { title: "Modifier un produit" };

export default async function EditProductPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdminPage("catalogue.manage");
  const { id } = await params;

  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return (
      <div className="admin-empty">
        <b>Produit introuvable</b>
        <Link href="/admin/products" className="button button-outline button-sm">
          Retour au catalogue
        </Link>
      </div>
    );
  }

  const [detail, options] = await Promise.all([
    getAdminProductDetail(id),
    getCatalogueOptions()
  ]);

  if (!detail.ok) {
    return (
      <div className="notice notice-error" role="alert">
        <AlertTriangle size={16} aria-hidden="true" />
        <div>{detail.message}</div>
      </div>
    );
  }
  if (!detail.data || !options.ok) {
    return (
      <div className="admin-empty">
        <b>Produit introuvable</b>
        <span>Ce produit n’existe pas ou a été supprimé.</span>
        <Link href="/admin/products" className="button button-outline button-sm">
          Retour au catalogue
        </Link>
      </div>
    );
  }

  const product = detail.data.product;
  const name = String(product.name_fr ?? "Produit");

  return (
    <>
      <div className="admin-section-heading">
        <div>
          <Link href="/admin/products" className="admin-link">
            ← Catalogue
          </Link>
          <h1>{name}</h1>
          <p>
            SKU {String(product.sku ?? "")} · dernière mise à jour{" "}
            {adminDateTime(String(product.updated_at ?? ""))}
          </p>
        </div>
        <div className="admin-heading-actions">
          <Link href="/admin/inventory" className="button button-outline button-sm">
            <Boxes size={14} aria-hidden="true" /> Stock
          </Link>
          {String(product.status) === "active" ? (
            <Link
              href={`/product/${String(product.slug)}`}
              className="button button-outline button-sm"
              target="_blank"
            >
              Voir la fiche
            </Link>
          ) : null}
        </div>
      </div>

      <div className="admin-kpi-row compact">
        <div className="admin-kpi">
          <span>Prix de vente</span>
          <b>{adminMoney(Number(product.price_dzd ?? 0))}</b>
          <small>Coût : {product.cost_dzd ? adminMoney(Number(product.cost_dzd)) : "non renseigné"}</small>
        </div>
        <div className="admin-kpi">
          <span>Stock physique</span>
          <b>{detail.data.inventory?.physical_quantity ?? 0}</b>
          <small>Réservé : {detail.data.inventory?.reserved_quantity ?? 0}</small>
        </div>
        <div className="admin-kpi">
          <span>Disponible</span>
          <b>{detail.data.inventory?.available_quantity ?? 0}</b>
          <small>Seuil : {String(product.low_stock_threshold ?? 10)}</small>
        </div>
      </div>

      <ProductForm
        product={product}
        images={detail.data.images}
        categories={options.data.categories}
        brands={options.data.brands}
      />
    </>
  );
}
