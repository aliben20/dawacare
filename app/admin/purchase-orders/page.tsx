import Link from "next/link";
import { AlertTriangle, ClipboardList, Plus } from "lucide-react";

import { requireAdminPage } from "@/lib/admin/guard";
import {
  adminDate,
  adminMoney,
  purchaseOrderStatusLabels
} from "@/lib/admin/labels";
import { getAdminPurchaseOrders } from "@/lib/admin/queries";

export const metadata = { title: "Achats" };

const TONE: Record<string, string> = {
  draft: "neutral",
  ordered: "info",
  partially_received: "gold",
  received: "success",
  cancelled: "danger"
};

export default async function AdminPurchaseOrdersPage() {
  await requireAdminPage("procurement.view");
  const result = await getAdminPurchaseOrders();

  return (
    <>
      <div className="admin-section-heading">
        <div>
          <h1>Commandes d’achat</h1>
          <p>Approvisionnement fournisseur et réceptions tracées par lot.</p>
        </div>
        <Link href="/admin/purchase-orders/new" className="button button-dark button-sm">
          <Plus size={14} aria-hidden="true" /> Nouvelle commande
        </Link>
      </div>

      {!result.ok ? (
        <div className="notice notice-error" role="alert">
          <AlertTriangle size={16} aria-hidden="true" />
          <div>
            <strong>Achats indisponibles</strong>
            {result.message}
          </div>
        </div>
      ) : result.data.length === 0 ? (
        <section className="admin-section">
          <div className="admin-empty">
            <ClipboardList size={26} aria-hidden="true" />
            <b>Aucune commande d’achat</b>
            <span>
              Créez une commande pour tracer les quantités attendues et les réceptions par
              lot.
            </span>
            <Link href="/admin/purchase-orders/new" className="button button-outline button-sm">
              Créer une commande
            </Link>
          </div>
        </section>
      ) : (
        <section className="admin-section">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Commande</th>
                  <th>Fournisseur</th>
                  <th>Statut</th>
                  <th>Attendue</th>
                  <th className="num">Lignes</th>
                  <th className="num">Unités</th>
                  <th className="num">Total</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {result.data.map((po) => (
                  <tr key={po.id}>
                    <td>
                      <Link href={`/admin/purchase-orders/${po.id}`} className="primary">
                        {po.po_number}
                      </Link>
                      <span className="sub">{adminDate(po.created_at)}</span>
                    </td>
                    <td>{po.supplier_name || "—"}</td>
                    <td>
                      <span className={`badge badge-${TONE[po.status] ?? "neutral"}`}>
                        {purchaseOrderStatusLabels[po.status]}
                      </span>
                    </td>
                    <td>{adminDate(po.expected_at)}</td>
                    <td className="num">{po.line_count}</td>
                    <td className="num">
                      {po.units_received} / {po.units_ordered}
                    </td>
                    <td className="num">{adminMoney(po.total_dzd)}</td>
                    <td className="actions">
                      <Link href={`/admin/purchase-orders/${po.id}`}>Ouvrir</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  );
}
