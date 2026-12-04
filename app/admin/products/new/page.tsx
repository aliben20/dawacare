import Link from "next/link";
import { AlertTriangle } from "lucide-react";

import { ProductForm } from "@/components/admin/product-form";
import { requireAdminPage } from "@/lib/admin/guard";
import { getCatalogueOptions } from "@/lib/admin/queries";

export const metadata = { title: "Nouveau produit" };

export default async function NewProductPage() {
  await requireAdminPage("catalogue.manage");
  const options = await getCatalogueOptions();

  if (!options.ok) {
    return (
      <div className="notice notice-error" role="alert">
        <AlertTriangle size={16} aria-hidden="true" />
        <div>{options.message}</div>
      </div>
    );
  }

  if (options.data.categories.length === 0) {
    return (
      <>
        <div className="admin-section-heading">
          <div>
            <h1>Nouveau produit</h1>
            <p>Une catégorie est nécessaire avant de créer un produit.</p>
          </div>
        </div>
        <div className="admin-section">
          <div className="admin-empty">
            <b>Aucune catégorie</b>
            <span>Créez d’abord une catégorie dans « Catégories & marques ».</span>
            <Link href="/admin/categories" className="button button-dark button-sm">
              Gérer les catégories
            </Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="admin-section-heading">
        <div>
          <h1>Nouveau produit</h1>
          <p>Le produit sera créé en brouillon tant que vous ne le publiez pas.</p>
        </div>
        <Link href="/admin/products" className="button button-outline button-sm">
          Annuler
        </Link>
      </div>
      <ProductForm categories={options.data.categories} brands={options.data.brands} />
    </>
  );
}
