import Link from "next/link";
import { AlertTriangle } from "lucide-react";

import { PurchaseOrderForm } from "@/components/admin/purchase-order-form";
import { requireAdminPage } from "@/lib/admin/guard";
import { getAdminProducts, getAdminSuppliers } from "@/lib/admin/queries";

export const metadata = { title: "Nouvelle commande d’achat" };

export default async function NewPurchaseOrderPage() {
  await requireAdminPage("procurement.manage");
  const [suppliers, products] = await Promise.all([
    getAdminSuppliers(),
    getAdminProducts({ pageSize: 100 })
  ]);

  if (!suppliers.ok || !products.ok) {
    return (
      <div className="notice notice-error" role="alert">
        <AlertTriangle size={16} aria-hidden="true" />
        <div>{!suppliers.ok ? suppliers.message : !products.ok ? products.message : ""}</div>
      </div>
    );
  }

  return (
    <>
      <div className="admin-section-heading">
        <div>
          <Link href="/admin/purchase-orders" className="admin-link">
            ← Achats
          </Link>
          <h1>Nouvelle commande d’achat</h1>
          <p>
            Une commande peut être réceptionnée partiellement. Chaque réception exige un lot
            et une date d’expiration.
          </p>
        </div>
      </div>
      <section className="admin-section">
        <PurchaseOrderForm
          suppliers={suppliers.data.map((supplier) => ({
            id: supplier.id,
            name: supplier.name
          }))}
          products={products.data.products.map((product) => ({
            id: product.id,
            sku: product.sku,
            name_fr: product.name_fr
          }))}
        />
      </section>
    </>
  );
}
