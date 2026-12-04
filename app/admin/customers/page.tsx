import Link from "next/link";
import { AlertTriangle, Search, Users } from "lucide-react";

import { requireAdminPage } from "@/lib/admin/guard";
import { adminDate, adminMoney } from "@/lib/admin/labels";
import { getAdminCustomers } from "@/lib/admin/queries";

export const metadata = { title: "Clients" };

export default async function AdminCustomersPage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdminPage("customers.view");
  const params = await searchParams;
  const search = typeof params.q === "string" ? params.q.trim().slice(0, 80) : "";
  const result = await getAdminCustomers(search);

  return (
    <>
      <div className="admin-section-heading">
        <div>
          <h1>Clients</h1>
          <p>Comptes créés sur la boutique. Les données sont limitées aux informations utiles.</p>
        </div>
      </div>

      <div className="admin-toolbar">
        <form action="/admin/customers" method="get" role="search" className="search">
          <label className="sr-only" htmlFor="admin-customers-search">
            Rechercher un client
          </label>
          <Search size={15} aria-hidden="true" />
          <input
            id="admin-customers-search"
            type="search"
            name="q"
            defaultValue={search}
            maxLength={80}
            placeholder="Nom du client…"
          />
          <button type="submit" className="button button-outline button-sm">
            Rechercher
          </button>
        </form>
      </div>

      {!result.ok ? (
        <div className="notice notice-error" role="alert">
          <AlertTriangle size={16} aria-hidden="true" />
          <div>
            <strong>Clients indisponibles</strong>
            {result.message}
          </div>
        </div>
      ) : result.data.length === 0 ? (
        <div className="admin-section">
          <div className="admin-empty">
            <Users size={26} aria-hidden="true" />
            <b>Aucun client</b>
            <span>
              {search
                ? "Aucun résultat pour cette recherche."
                : "Les comptes clients apparaîtront ici après inscription."}
            </span>
            {search ? (
              <Link href="/admin/customers" className="button button-outline button-sm">
                Effacer la recherche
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
                  <th>Client</th>
                  <th>Téléphone</th>
                  <th>Langue</th>
                  <th className="num">Commandes</th>
                  <th className="num">Total livré</th>
                  <th>Dernière commande</th>
                  <th>Inscription</th>
                </tr>
              </thead>
              <tbody>
                {result.data.map((customer) => (
                  <tr key={customer.id}>
                    <td>
                      <span className="primary">{customer.full_name || "Sans nom"}</span>
                      <span className="sub">{customer.id.slice(0, 8)}…</span>
                    </td>
                    <td dir="ltr">{customer.phone || "—"}</td>
                    <td>{customer.locale.toUpperCase()}</td>
                    <td className="num">{customer.order_count}</td>
                    <td className="num">{adminMoney(customer.total_spent)}</td>
                    <td>{customer.last_order_at ? adminDate(customer.last_order_at) : "—"}</td>
                    <td>{adminDate(customer.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <p className="admin-muted">
        Les adresses complètes et les notes de commande restent visibles uniquement dans le
        détail des commandes, pour limiter la diffusion de données personnelles.
      </p>
    </>
  );
}
