import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Boxes,
  ClipboardList,
  ShoppingBag,
  Users
} from "lucide-react";

import { requireAdminPage } from "@/lib/admin/guard";
import { adminDate, adminMoney, orderStatusLabels } from "@/lib/admin/labels";
import { getAdminDashboard } from "@/lib/admin/queries";
import { statusTone } from "@/lib/format";

export const metadata = { title: "Vue d’ensemble" };

export default async function AdminDashboardPage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdminPage("dashboard.view");
  const params = await searchParams;
  const result = await getAdminDashboard();
  const forbidden = params.forbidden === "1";

  return (
    <>
      <div className="admin-section-heading">
        <div>
          <h1>Vue d’ensemble</h1>
          <p>Activité réelle de la pharmacie, sans indicateur simulé.</p>
        </div>
        <div className="admin-heading-actions">
          <Link href="/admin/orders" className="button button-dark button-sm">
            <ShoppingBag size={14} aria-hidden="true" /> Commandes
          </Link>
          <Link href="/admin/products/new" className="button button-outline button-sm">
            Nouveau produit
          </Link>
        </div>
      </div>

      {forbidden ? (
        <div className="notice notice-warning" role="alert">
          <AlertTriangle size={15} aria-hidden="true" />
          <div>Vous n’avez pas la permission d’accéder à cette section.</div>
        </div>
      ) : null}

      {!result.ok ? (
        <div className="notice notice-error" role="alert">
          <AlertTriangle size={16} aria-hidden="true" />
          <div>
            <strong>Données indisponibles</strong>
            {result.message}
          </div>
        </div>
      ) : (
        <>
          <div className="admin-kpi-row">
            <div className="admin-kpi">
              <span>À vérifier</span>
              <b>{result.data.counts.pending_review + result.data.counts.submitted}</b>
              <small>commandes en attente de traitement</small>
            </div>
            <div className="admin-kpi">
              <span>Commandes actives</span>
              <b>{result.data.activeOrders}</b>
              <small>{result.data.todayOrders} reçues aujourd’hui</small>
            </div>
            <div className="admin-kpi">
              <span>Chiffre livré</span>
              <b>{adminMoney(result.data.deliveredRevenue)}</b>
              <small>{result.data.counts.delivered} commandes livrées</small>
            </div>
            <div className="admin-kpi">
              <span>Clients</span>
              <b>{result.data.customers}</b>
              <small>{result.data.totalOrders} commandes au total</small>
            </div>
          </div>

          <div className="admin-grid-2">
            <section className="admin-section">
              <div className="admin-section-heading">
                <div>
                  <h2>
                    <ShoppingBag size={16} aria-hidden="true" /> Dernières commandes
                  </h2>
                  <p>Les commandes les plus récentes, tous statuts confondus.</p>
                </div>
                <Link href="/admin/orders" className="admin-link">
                  Tout voir <ArrowRight size={13} aria-hidden="true" />
                </Link>
              </div>

              {result.data.recentOrders.length === 0 ? (
                <div className="admin-empty">
                  <ShoppingBag size={24} aria-hidden="true" />
                  <b>Aucune commande</b>
                  <span>Les commandes apparaîtront ici dès qu’un client validera son panier.</span>
                </div>
              ) : (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Commande</th>
                        <th>Client</th>
                        <th>Statut</th>
                        <th className="num">Total</th>
                        <th />
                      </tr>
                    </thead>
                    <tbody>
                      {result.data.recentOrders.map((order) => (
                        <tr key={order.id}>
                          <td>
                            <span className="primary">{order.order_number}</span>
                            <span className="sub">{adminDate(order.created_at)}</span>
                          </td>
                          <td>
                            <span className="primary">
                              {order.customer_name || order.delivery_recipient}
                            </span>
                            <span className="sub">{order.delivery_phone}</span>
                          </td>
                          <td>
                            <span className={`badge badge-${statusTone(order.status)}`}>
                              {orderStatusLabels[order.status]}
                            </span>
                          </td>
                          <td className="num">{adminMoney(order.total_dzd)}</td>
                          <td className="actions">
                            <Link href={`/admin/orders/${order.id}`}>Ouvrir</Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className="admin-section">
              <div className="admin-section-heading">
                <div>
                  <h2>
                    <Boxes size={16} aria-hidden="true" /> Stock bas
                  </h2>
                  <p>Produits dont le stock disponible est au seuil ou en dessous.</p>
                </div>
                <Link href="/admin/inventory?low=1" className="admin-link">
                  Inventaire
                </Link>
              </div>

              {result.data.lowStock.length === 0 ? (
                <div className="admin-empty">
                  <Boxes size={24} aria-hidden="true" />
                  <b>Aucune alerte</b>
                  <span>Les seuils de stock sont respectés.</span>
                </div>
              ) : (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Produit</th>
                        <th className="num">Disponible</th>
                        <th className="num">Seuil</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.data.lowStock.map((product) => (
                        <tr key={product.product_id}>
                          <td>
                            <span className="primary">{product.name_fr}</span>
                            <span className="sub">{product.sku}</span>
                          </td>
                          <td className="num">{product.available_quantity}</td>
                          <td className="num">{product.low_stock_threshold}</td>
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
                <h2>
                  <ClipboardList size={16} aria-hidden="true" /> Lots à surveiller
                </h2>
                <p>Lots non vides expirant dans les 90 prochains jours ou déjà expirés.</p>
              </div>
              <Link href="/admin/batches" className="admin-link">
                Tous les lots
              </Link>
            </div>

            {result.data.expiringBatches.length === 0 ? (
              <div className="admin-empty">
                <ClipboardList size={24} aria-hidden="true" />
                <b>Aucun lot proche de l’expiration</b>
                <span>Les dates d’expiration seront affichées ici.</span>
              </div>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Produit</th>
                      <th>Lot</th>
                      <th>Expiration</th>
                      <th className="num">Restant</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.data.expiringBatches.map((batch) => (
                      <tr key={batch.id}>
                        <td>
                          <span className="primary">{batch.product_name}</span>
                          <span className="sub">{batch.product_sku}</span>
                        </td>
                        <td>{batch.batch_number}</td>
                        <td>{adminDate(batch.expiry_date)}</td>
                        <td className="num">{batch.quantity_remaining}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="admin-section">
            <div className="admin-section-heading">
              <div>
                <h2>Accès rapides</h2>
                <p>Modules opérationnels de l’espace administration.</p>
              </div>
            </div>
            <div className="quick-links">
              <Link href="/admin/orders">
                <ShoppingBag size={17} aria-hidden="true" /> Traiter les commandes
              </Link>
              <Link href="/admin/inventory">
                <Boxes size={17} aria-hidden="true" /> Mouvements de stock
              </Link>
              <Link href="/admin/customers">
                <Users size={17} aria-hidden="true" /> Clients
              </Link>
              <Link href="/admin/reports">
                <BarChart3 size={17} aria-hidden="true" /> Rapports réels
              </Link>
            </div>
          </section>
        </>
      )}
    </>
  );
}
