import Link from "next/link";
import { AlertTriangle, Search, ShoppingBag } from "lucide-react";

import { requireAdminPage } from "@/lib/admin/guard";
import {
  adminDate,
  adminMoney,
  orderStatusLabels,
  paymentStatusLabels,
  statusOptions
} from "@/lib/admin/labels";
import { getAdminOrders } from "@/lib/admin/queries";
import { paymentTone, statusTone } from "@/lib/format";

export const metadata = { title: "Commandes" };

function asString(value: string | string[] | undefined, max = 80): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export default async function AdminOrdersPage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdminPage("orders.view");
  const params = await searchParams;
  const search = asString(params.q);
  const status = asString(params.status, 30);
  const rawPage = Number(asString(params.page, 6));
  const page = Number.isFinite(rawPage) && rawPage > 0 ? Math.floor(rawPage) : 1;
  const result = await getAdminOrders({ search, status, page, pageSize: 20 });
  const totalPages = result.ok ? Math.max(1, Math.ceil(result.data.total / 20)) : 1;

  function href(target: number, nextStatus = status) {
    const query = new URLSearchParams();
    if (search) query.set("q", search);
    if (nextStatus) query.set("status", nextStatus);
    if (target > 1) query.set("page", String(target));
    const value = query.toString();
    return value ? `/admin/orders?${value}` : "/admin/orders";
  }

  return (
    <>
      <div className="admin-section-heading">
        <div>
          <h1>Commandes</h1>
          <p>
            {result.ok
              ? `${result.data.total} commande${result.data.total > 1 ? "s" : ""} correspondant aux filtres.`
              : "Liste des commandes."}
          </p>
        </div>
      </div>

      <div className="admin-toolbar">
        <form action="/admin/orders" method="get" role="search" className="search">
          <label className="sr-only" htmlFor="admin-orders-search">
            Rechercher une commande
          </label>
          <Search size={15} aria-hidden="true" />
          <input
            id="admin-orders-search"
            type="search"
            name="q"
            defaultValue={search}
            maxLength={80}
            placeholder="N° commande, destinataire, téléphone…"
          />
          {status ? <input type="hidden" name="status" value={status} /> : null}
          <button type="submit" className="button button-outline button-sm">
            Rechercher
          </button>
        </form>
        <div className="admin-tabs">
          <Link href="/admin/orders" aria-current={!status ? "page" : undefined}>
            Toutes
          </Link>
          <Link
            href="/admin/orders?status=submitted"
            aria-current={status === "submitted" ? "page" : undefined}
          >
            Envoyées
          </Link>
          <Link
            href="/admin/orders?status=pending_review"
            aria-current={status === "pending_review" ? "page" : undefined}
          >
            À vérifier
          </Link>
          <Link
            href="/admin/orders?status=preparing"
            aria-current={status === "preparing" ? "page" : undefined}
          >
            Préparation
          </Link>
          <Link
            href="/admin/orders?status=dispatched"
            aria-current={status === "dispatched" ? "page" : undefined}
          >
            Expédiées
          </Link>
        </div>
      </div>

      {!result.ok ? (
        <div className="notice notice-error" role="alert">
          <AlertTriangle size={16} aria-hidden="true" />
          <div>
            <strong>Commandes indisponibles</strong>
            {result.message}
          </div>
        </div>
      ) : result.data.orders.length === 0 ? (
        <div className="admin-section">
          <div className="admin-empty">
            <ShoppingBag size={26} aria-hidden="true" />
            <b>Aucune commande</b>
            <span>
              {search || status
                ? "Aucun résultat pour ces filtres. Élargissez la recherche."
                : "Les commandes clients apparaîtront ici."}
            </span>
            {search || status ? (
              <Link href="/admin/orders" className="button button-outline button-sm">
                Effacer les filtres
              </Link>
            ) : null}
          </div>
        </div>
      ) : (
        <section className="admin-section">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Commande</th>
                  <th>Client</th>
                  <th>Statut</th>
                  <th>Paiement</th>
                  <th className="num">Total</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {result.data.orders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <Link href={`/admin/orders/${order.id}`} className="primary">
                        {order.order_number}
                      </Link>
                      <span className="sub">{adminDate(order.created_at)}</span>
                    </td>
                    <td>
                      <span className="primary">
                        {order.customer_name || order.delivery_recipient}
                      </span>
                      <span className="sub" dir="ltr">
                        {order.delivery_phone}
                      </span>
                    </td>
                    <td>
                      <span className={`badge badge-${statusTone(order.status)}`}>
                        {orderStatusLabels[order.status]}
                      </span>
                    </td>
                    <td>
                      <span className={`badge badge-${paymentTone(order.payment_status)}`}>
                        {paymentStatusLabels[order.payment_status]}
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

      <div className="admin-section">
        <div className="admin-tabs">
          {statusOptions.map((option) => (
            <Link
              key={option}
              href={href(1, option)}
              aria-current={status === option ? "page" : undefined}
            >
              {orderStatusLabels[option]}
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
