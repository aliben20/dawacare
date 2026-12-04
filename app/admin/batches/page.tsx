import Link from "next/link";
import { AlertTriangle, ClipboardList } from "lucide-react";

import { requireAdminPage } from "@/lib/admin/guard";
import { adminDate } from "@/lib/admin/labels";
import { getAdminBatches } from "@/lib/admin/queries";

export const metadata = { title: "Lots & expiration" };

function expiryState(expiry: string | null): {
  label: string;
  tone: string;
  days: number | null;
} {
  if (!expiry) return { label: "Sans date", tone: "neutral", days: null };
  const end = new Date(`${expiry}T23:59:59`);
  if (Number.isNaN(end.getTime())) return { label: "Date invalide", tone: "danger", days: null };
  const days = Math.ceil((end.getTime() - Date.now()) / 86_400_000);
  if (days < 0) return { label: `Expiré (${Math.abs(days)} j)`, tone: "danger", days };
  if (days <= 30) return { label: `Expire dans ${days} j`, tone: "danger", days };
  if (days <= 90) return { label: `Expire dans ${days} j`, tone: "gold", days };
  return { label: "Valide", tone: "success", days };
}

export default async function AdminBatchesPage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdminPage("inventory.view");
  const params = await searchParams;
  const expiringOnly = params.expiring === "1";
  const includeEmpty = params.empty === "1";
  const result = await getAdminBatches({ expiringOnly, includeEmpty });

  return (
    <>
      <div className="admin-section-heading">
        <div>
          <h1>Lots & expiration</h1>
          <p>
            Traçabilité par lot. Un lot expiré bloque la préparation d’une commande qui le
            consommerait.
          </p>
        </div>
        <div className="admin-heading-actions">
          <Link
            href={expiringOnly ? "/admin/batches" : "/admin/batches?expiring=1"}
            className="button button-outline button-sm"
          >
            {expiringOnly ? "Tous les lots" : "Expire sous 90 jours"}
          </Link>
          <Link
            href={includeEmpty ? "/admin/batches" : "/admin/batches?empty=1"}
            className="button button-outline button-sm"
          >
            {includeEmpty ? "Masquer les lots vides" : "Afficher les lots vides"}
          </Link>
          <Link href="/admin/inventory" className="button button-dark button-sm">
            Mouvements de stock
          </Link>
        </div>
      </div>

      {!result.ok ? (
        <div className="notice notice-error" role="alert">
          <AlertTriangle size={16} aria-hidden="true" />
          <div>
            <strong>Lots indisponibles</strong>
            {result.message}
          </div>
        </div>
      ) : result.data.length === 0 ? (
        <section className="admin-section">
          <div className="admin-empty">
            <ClipboardList size={26} aria-hidden="true" />
            <b>Aucun lot</b>
            <span>
              Créez des lots via une réception fournisseur dans l’inventaire. Aucun lot de
              démonstration n’est fourni.
            </span>
            <Link href="/admin/inventory" className="button button-outline button-sm">
              Enregistrer une réception
            </Link>
          </div>
        </section>
      ) : (
        <section className="admin-section">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Produit</th>
                  <th>Lot</th>
                  <th>Fournisseur</th>
                  <th>Expiration</th>
                  <th>État</th>
                  <th className="num">Reçu</th>
                  <th className="num">Restant</th>
                </tr>
              </thead>
              <tbody>
                {result.data.map((batch) => {
                  const state = expiryState(batch.expiry_date);
                  return (
                    <tr key={batch.id}>
                      <td>
                        <span className="primary">{batch.product_name}</span>
                        <span className="sub">{batch.product_sku}</span>
                      </td>
                      <td>{batch.batch_number}</td>
                      <td>{batch.supplier_name || "—"}</td>
                      <td>{adminDate(batch.expiry_date)}</td>
                      <td>
                        <span className={`badge badge-${state.tone}`}>{state.label}</span>
                      </td>
                      <td className="num">{batch.quantity_received}</td>
                      <td className="num">{batch.quantity_remaining}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <div className="notice notice-info">
        <AlertTriangle size={15} aria-hidden="true" />
        <div>
          Les corrections de quantité se font uniquement par mouvement de stock. Les dates
          d’expiration sont contrôlées lors de la préparation des commandes.
        </div>
      </div>
    </>
  );
}
