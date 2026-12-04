import { AlertTriangle, BarChart3, Package } from "lucide-react";

import { requireAdminPage } from "@/lib/admin/guard";
import {
  adminMoney,
  movementLabels,
  orderStatusLabels,
  statusOptions
} from "@/lib/admin/labels";
import { getAdminReports } from "@/lib/admin/queries";
import type { StockMovementType } from "@/lib/types";

export const metadata = { title: "Rapports" };

export default async function AdminReportsPage() {
  await requireAdminPage("reports.view");
  const result = await getAdminReports();

  if (!result.ok) {
    return (
      <div className="notice notice-error" role="alert">
        <AlertTriangle size={16} aria-hidden="true" />
        <div>
          <strong>Rapports indisponibles</strong>
          {result.message}
        </div>
      </div>
    );
  }

  const data = result.data;
  const maxUnits = Math.max(1, ...data.topProducts.map((product) => product.units));

  return (
    <>
      <div className="admin-section-heading">
        <div>
          <h1>Rapports</h1>
          <p>
            Indicateurs calculés sur les commandes et mouvements réels. Aucune donnée
            simulée.
          </p>
        </div>
        <span className="badge badge-neutral">Données actuelles</span>
      </div>

      <div className="admin-kpi-row">
        <div className="admin-kpi">
          <span>Chiffre livré</span>
          <b>{adminMoney(data.deliveredRevenue)}</b>
          <small>{data.deliveredOrders} commandes livrées</small>
        </div>
        <div className="admin-kpi">
          <span>Panier moyen livré</span>
          <b>{adminMoney(data.averageOrderValue)}</b>
          <small>sur les commandes livrées</small>
        </div>
        <div className="admin-kpi">
          <span>Commandes</span>
          <b>{data.totalOrders}</b>
          <small>tous statuts confondus</small>
        </div>
        <div className="admin-kpi">
          <span>Alertes stock</span>
          <b>{data.lowStockCount}</b>
          <small>{data.expiringBatches} lot(s) proche(s) de l’expiration</small>
        </div>
      </div>

      <div className="admin-grid-2">
        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <h2>
                <BarChart3 size={16} aria-hidden="true" /> Répartition des commandes
              </h2>
              <p>État actuel du pipeline, sans projection.</p>
            </div>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Statut</th>
                  <th className="num">Commandes</th>
                  <th className="num">Part</th>
                </tr>
              </thead>
              <tbody>
                {statusOptions.map((status) => {
                  const count = data.orderCounts[status];
                  const share =
                    data.totalOrders > 0 ? Math.round((count / data.totalOrders) * 100) : 0;
                  return (
                    <tr key={status}>
                      <td>{orderStatusLabels[status]}</td>
                      <td className="num">{count}</td>
                      <td className="num">{share} %</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <h2>
                <Package size={16} aria-hidden="true" /> Produits les plus livrés
              </h2>
              <p>Classement par unités livrées, tous historiques confondus.</p>
            </div>
          </div>
          {data.topProducts.length === 0 ? (
            <div className="admin-empty">
              <Package size={24} aria-hidden="true" />
              <b>Aucune vente livrée</b>
              <span>Le classement apparaîtra après les premières livraisons.</span>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Produit</th>
                    <th className="num">Unités</th>
                    <th>Volume</th>
                    <th className="num">Chiffre</th>
                  </tr>
                </thead>
                <tbody>
                  {data.topProducts.map((product) => (
                    <tr key={`${product.sku}-${product.product_name}`}>
                      <td>
                        <span className="primary">{product.product_name}</span>
                        <span className="sub">{product.sku}</span>
                      </td>
                      <td className="num">{product.units}</td>
                      <td>
                        <span className="bar-track" aria-hidden="true">
                          <span
                            className="bar-fill"
                            style={{ width: `${Math.round((product.units / maxUnits) * 100)}%` }}
                          />
                        </span>
                      </td>
                      <td className="num">{adminMoney(product.revenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      <section className="admin-section">
        <div className="admin-section-heading">
          <div>
            <h2>Mouvements de stock (30 derniers jours)</h2>
            <p>Nombre de mouvements par type, réceptions, réservations et ventes incluses.</p>
          </div>
        </div>
        {data.movementsLast30.length === 0 ? (
          <div className="admin-empty">
            <b>Aucun mouvement</b>
            <span>Aucun mouvement de stock enregistré sur les 30 derniers jours.</span>
          </div>
        ) : (
          <div className="quick-links">
            {data.movementsLast30.map((entry) => (
              <div key={entry.movement_type} className="admin-mini-stat">
                <span>
                  {movementLabels[entry.movement_type as StockMovementType] ??
                    entry.movement_type}
                </span>
                <b>{entry.count}</b>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="notice notice-info">
        <AlertTriangle size={15} aria-hidden="true" />
        <div>
          Les rapports financiers ne remplacent pas une comptabilité légale. Les montants
          affichés concernent uniquement les commandes marquées « livrée ».
        </div>
      </div>
    </>
  );
}
