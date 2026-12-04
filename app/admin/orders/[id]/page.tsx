import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  CreditCard,
  Package,
  ShieldCheck,
  Truck
} from "lucide-react";

import { ActionForm } from "@/components/admin/action-form";
import { transitionOrderAction, updateInternalNoteAction } from "@/lib/actions/admin-orders";
import { requireAdminPage } from "@/lib/admin/guard";
import {
  adminDateTime,
  adminMoney,
  nextOrderStatuses,
  orderStatusLabels,
  paymentStatusLabels,
  shipmentStatusLabels
} from "@/lib/admin/labels";
import { getAdminOrderDetail } from "@/lib/admin/queries";
import { paymentTone, statusTone } from "@/lib/format";

export const metadata = { title: "Commande" };

export default async function AdminOrderDetailPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdminPage("orders.view");
  const { id } = await params;

  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return (
      <div className="admin-empty">
        <Package size={26} aria-hidden="true" />
        <b>Commande introuvable</b>
        <Link href="/admin/orders" className="button button-outline button-sm">
          Retour aux commandes
        </Link>
      </div>
    );
  }

  const result = await getAdminOrderDetail(id);

  if (!result.ok) {
    return (
      <div className="notice notice-error" role="alert">
        <AlertTriangle size={16} aria-hidden="true" />
        <div>
          <strong>Commande indisponible</strong>
          {result.message}
        </div>
      </div>
    );
  }

  if (!result.data) {
    return (
      <div className="admin-empty">
        <Package size={26} aria-hidden="true" />
        <b>Commande introuvable</b>
        <span>Cette commande n’existe pas ou a été supprimée.</span>
        <Link href="/admin/orders" className="button button-outline button-sm">
          Retour aux commandes
        </Link>
      </div>
    );
  }

  const { order, customer, items, history, payments, shipment } = result.data;
  const next = nextOrderStatuses(order.status);
  const paid = payments.reduce(
    (sum, payment) => sum + (payment.status === "confirmed" ? payment.amount_dzd : 0),
    0
  );

  return (
    <>
      <div className="admin-section-heading">
        <div>
          <Link href="/admin/orders" className="admin-link">
            <ArrowLeft size={13} aria-hidden="true" /> Toutes les commandes
          </Link>
          <h1>{order.order_number}</h1>
          <p>
            Reçue le {adminDateTime(order.created_at)} · {items.length} ligne
            {items.length > 1 ? "s" : ""}
          </p>
        </div>
        <div className="admin-heading-actions">
          <span className={`badge badge-${statusTone(order.status)}`}>
            {orderStatusLabels[order.status]}
          </span>
          <span className={`badge badge-${paymentTone(order.payment_status)}`}>
            {paymentStatusLabels[order.payment_status]}
          </span>
        </div>
      </div>

      {order.status === "delivered" && !order.stock_fulfilled_at ? (
        <div className="notice notice-warning">
          <AlertTriangle size={15} aria-hidden="true" />
          <div>
            Cette commande est livrée mais aucune sortie de stock n’est enregistrée. Vérifiez
            l’inventaire.
          </div>
        </div>
      ) : null}

      <div className="admin-order-summary">
        <div>
          <span>Client</span>
          <b>{customer?.full_name || order.delivery_recipient}</b>
          <small dir="ltr">{order.delivery_phone}</small>
        </div>
        <div>
          <span>Destinataire</span>
          <b>{order.delivery_recipient}</b>
          <small>{order.commune_name} · wilaya {order.wilaya_code}</small>
        </div>
        <div>
          <span>Paiement</span>
          <b>{paymentStatusLabels[order.payment_status]}</b>
          <small>
            {adminMoney(paid)} encaissés sur {adminMoney(order.total_dzd)}
          </small>
        </div>
        <div>
          <span>Stock</span>
          <b>{order.stock_fulfilled_at ? "Sortie effectuée" : "Non déduit"}</b>
          <small>
            {order.stock_released_at ? "Réservation libérée" : "Réservation conservée"}
          </small>
        </div>
      </div>

      <div className="admin-grid-2">
        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <h2>
                <Package size={15} aria-hidden="true" /> Articles
              </h2>
              <p>Prix figés au moment de la commande.</p>
            </div>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Produit</th>
                  <th className="num">Qté</th>
                  <th className="num">P.U.</th>
                  <th className="num">Total</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <span className="primary">{item.product_name}</span>
                      <span className="sub">
                        {item.sku}
                        {item.requires_prescription ? " · ordonnance" : ""}
                      </span>
                    </td>
                    <td className="num">{item.quantity}</td>
                    <td className="num">{adminMoney(item.unit_price_dzd)}</td>
                    <td className="num">{adminMoney(item.line_total_dzd)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="admin-order-total">
            <div>
              <span>Sous-total</span>
              <span>{adminMoney(order.subtotal_dzd)}</span>
            </div>
            <div>
              <span>Livraison</span>
              <span>{adminMoney(order.delivery_fee_dzd)}</span>
            </div>
            {order.discount_dzd > 0 ? (
              <div>
                <span>Remise {order.promo_code ? `(${order.promo_code})` : ""}</span>
                <span>−{adminMoney(order.discount_dzd)}</span>
              </div>
            ) : null}
            <div className="grand-total">
              <span>Total</span>
              <strong>{adminMoney(order.total_dzd)}</strong>
            </div>
          </div>

          <div className="admin-order-address">
            <h3>Livraison</h3>
            <p>
              {order.address_line}
              {order.landmark ? (
                <>
                  <br />
                  {order.landmark}
                </>
              ) : null}
              <br />
              {order.commune_name} · wilaya {order.wilaya_code}
              <br />
              <span dir="ltr">{order.delivery_phone}</span>
            </p>
            {order.customer_note ? (
              <>
                <h3>Note du client</h3>
                <p className="admin-muted" style={{ whiteSpace: "pre-line" }}>
                  {order.customer_note}
                </p>
              </>
            ) : null}
          </div>
        </section>

        <div>
          <section className="admin-section">
            <div className="admin-section-heading">
              <div>
                <h2>
                  <ShieldCheck size={15} aria-hidden="true" /> Traitement
                </h2>
                <p>Les transitions invalides sont refusées par la base de données.</p>
              </div>
            </div>
            {next.length === 0 ? (
              <p className="admin-muted">
                Cette commande est dans un état final. Aucune transition n’est disponible.
              </p>
            ) : (
              <ActionForm
                action={transitionOrderAction}
                submitLabel="Appliquer le statut"
                hiddenFields={{ orderId: order.id }}
                confirmMessage="Confirmer le changement de statut de cette commande ?"
              >
                <div className="field">
                  <label htmlFor="order-next-status">Nouveau statut *</label>
                  <select id="order-next-status" name="status" required>
                    {next.map((status) => (
                      <option key={status} value={status}>
                        {orderStatusLabels[status]}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="order-status-note">Note de transition</label>
                  <textarea
                    id="order-status-note"
                    name="note"
                    maxLength={1000}
                    rows={2}
                    placeholder="Motif de refus, informations de suivi…"
                  />
                </div>
              </ActionForm>
            )}
            {order.internal_note ? (
              <p className="admin-muted" style={{ whiteSpace: "pre-line" }}>
                <b>Note interne actuelle :</b>
                <br />
                {order.internal_note}
              </p>
            ) : null}
          </section>

          <section className="admin-section">
            <div className="admin-section-heading">
              <div>
                <h2>Note interne</h2>
                <p>Visible uniquement par l’équipe.</p>
              </div>
            </div>
            <ActionForm
              action={updateInternalNoteAction}
              submitLabel="Enregistrer la note"
              hiddenFields={{ orderId: order.id }}
            >
              <div className="field">
                <label htmlFor="order-internal-note">Note</label>
                <textarea
                  id="order-internal-note"
                  name="internalNote"
                  maxLength={2000}
                  rows={3}
                  defaultValue={order.internal_note ?? ""}
                />
              </div>
            </ActionForm>
          </section>

          <section className="admin-section">
            <div className="admin-section-heading">
              <div>
                <h2>
                  <Truck size={15} aria-hidden="true" /> Expédition
                </h2>
                <p>Transporteur et suivi éventuels.</p>
              </div>
              <Link href="/admin/delivery" className="admin-link">
                Gérer
              </Link>
            </div>
            {shipment ? (
              <div className="admin-order-summary compact">
                <div>
                  <span>Numéro de suivi</span>
                  <b>{shipment.tracking_number || "—"}</b>
                  <small>Transporteur non renseigné sur la commande</small>
                </div>
                <div>
                  <span>Statut</span>
                  <b>{shipmentStatusLabels[shipment.status]}</b>
                  <small>{shipment.fee_dzd ? adminMoney(shipment.fee_dzd) : "Frais non saisis"}</small>
                </div>
              </div>
            ) : (
              <p className="admin-muted">
                Aucune expédition enregistrée. Créez-la depuis le module Livraisons.
              </p>
            )}
          </section>

          <section className="admin-section">
            <div className="admin-section-heading">
              <div>
                <h2>
                  <CreditCard size={15} aria-hidden="true" /> Paiements
                </h2>
                <p>Statut de paiement séparé du statut de la commande.</p>
              </div>
              <Link href="/admin/payments" className="admin-link">
                Encaisser
              </Link>
            </div>
            {payments.length === 0 ? (
              <p className="admin-muted">Aucun paiement enregistré.</p>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Méthode</th>
                      <th>Statut</th>
                      <th className="num">Montant</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map((payment) => (
                      <tr key={payment.id}>
                        <td>{adminDateTime(payment.created_at)}</td>
                        <td>{paymentMethodLabel(payment.method)}</td>
                        <td>{payment.status}</td>
                        <td className="num">{adminMoney(payment.amount_dzd)}</td>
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
                <h2>Historique</h2>
                <p>Journal des transitions, alimenté par les fonctions serveur.</p>
              </div>
            </div>
            {history.length === 0 ? (
              <p className="admin-muted">Aucun historique.</p>
            ) : (
              <ol className="order-timeline admin-timeline">
                {history.map((entry) => (
                  <li key={entry.id} className="done">
                    <span className="dot" aria-hidden="true" />
                    <div>
                      <b>{orderStatusLabels[entry.to_status]}</b>
                      <span>{adminDateTime(entry.created_at)}</span>
                      <span>
                        {entry.changed_by_role}
                        {entry.note ? ` · ${entry.note}` : ""}
                      </span>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      </div>
    </>
  );
}

function paymentMethodLabel(method: string): string {
  switch (method) {
    case "cash_on_delivery":
      return "Espèces à la livraison";
    case "bank_transfer":
      return "Virement";
    case "card":
      return "Carte";
    default:
      return "Autre";
  }
}
