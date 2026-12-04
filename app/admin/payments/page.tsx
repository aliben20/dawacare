import Link from "next/link";
import { AlertTriangle, CreditCard } from "lucide-react";

import { ActionForm } from "@/components/admin/action-form";
import {
  recordPaymentAction,
  setOrderPaymentStatusAction
} from "@/lib/actions/admin-payments";
import { requireAdminPage } from "@/lib/admin/guard";
import {
  adminDateTime,
  adminMoney,
  orderStatusLabels,
  paymentStatusLabels
} from "@/lib/admin/labels";
import { getAdminPayments } from "@/lib/admin/queries";
import { paymentTone } from "@/lib/format";

export const metadata = { title: "Paiements" };

const METHOD_LABELS: Record<string, string> = {
  cash_on_delivery: "Espèces à la livraison",
  bank_transfer: "Virement bancaire",
  card: "Carte",
  other: "Autre"
};

const RECORD_LABELS: Record<string, string> = {
  pending: "En attente",
  confirmed: "Confirmé",
  failed: "Échec",
  refunded: "Remboursé"
};

export default async function AdminPaymentsPage() {
  await requireAdminPage("payments.view");
  const result = await getAdminPayments();

  if (!result.ok) {
    return (
      <div className="notice notice-error" role="alert">
        <AlertTriangle size={16} aria-hidden="true" />
        <div>
          <strong>Paiements indisponibles</strong>
          {result.message}
        </div>
      </div>
    );
  }

  const { payments, openOrders } = result.data;
  const confirmedTotal = payments
    .filter((payment) => payment.status === "confirmed")
    .reduce((sum, payment) => sum + payment.amount_dzd, 0);

  return (
    <>
      <div className="admin-section-heading">
        <div>
          <h1>Paiements & rapprochement</h1>
          <p>
            Les paiements sont enregistrés séparément du statut de la commande. Le statut de
            paiement est recalculé côté serveur.
          </p>
        </div>
      </div>

      <div className="admin-kpi-row compact">
        <div className="admin-kpi">
          <span>Encaissements confirmés</span>
          <b>{adminMoney(confirmedTotal)}</b>
          <small>{payments.length} enregistrements affichés</small>
        </div>
        <div className="admin-kpi">
          <span>Commandes à encaisser</span>
          <b>{openOrders.length}</b>
          <small>paiement non soldé</small>
        </div>
      </div>

      <div className="admin-grid-2">
        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <h2>
                <CreditCard size={16} aria-hidden="true" /> Enregistrer un paiement
              </h2>
              <p>Le montant est validé et rapproché de la commande.</p>
            </div>
          </div>
          {openOrders.length === 0 ? (
            <p className="admin-muted">
              Aucune commande ouverte à encaisser. Les commandes entièrement payées ou
              annulées n’apparaissent pas ici.
            </p>
          ) : (
            <ActionForm
              action={recordPaymentAction}
              submitLabel="Enregistrer le paiement"
              confirmMessage="Confirmer l’enregistrement de ce paiement ?"
            >
              <div className="form-grid">
                <div className="field span-2">
                  <label htmlFor="payment-order">Commande *</label>
                  <select id="payment-order" name="orderId" required defaultValue="">
                    <option value="">— Choisir —</option>
                    {openOrders.map((order) => (
                      <option key={order.id} value={order.id}>
                        {order.order_number} · {orderStatusLabels[order.status]} ·{" "}
                        {paymentStatusLabels[order.payment_status]} ·{" "}
                        {adminMoney(order.total_dzd)}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="payment-amount">Montant (DZD) *</label>
                  <input
                    id="payment-amount"
                    name="amountDzd"
                    type="number"
                    min={0.01}
                    step="0.01"
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="payment-method">Méthode *</label>
                  <select
                    id="payment-method"
                    name="method"
                    required
                    defaultValue="cash_on_delivery"
                  >
                    {Object.entries(METHOD_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field span-2">
                  <label htmlFor="payment-reference">Référence</label>
                  <input
                    id="payment-reference"
                    name="reference"
                    maxLength={120}
                    dir="ltr"
                  />
                </div>
                <div className="field span-2">
                  <label htmlFor="payment-note">Note</label>
                  <textarea id="payment-note" name="note" maxLength={500} rows={2} />
                </div>
              </div>
            </ActionForm>
          )}
        </section>

        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <h2>Corriger le statut de paiement</h2>
              <p>
                Utilisez cette action uniquement pour corriger un statut après vérification.
                Elle est auditée.
              </p>
            </div>
          </div>
          {openOrders.length === 0 ? (
            <p className="admin-muted">Aucune commande ouverte.</p>
          ) : (
            <ActionForm
              action={setOrderPaymentStatusAction}
              submitLabel="Mettre à jour le statut"
              confirmMessage="Confirmer la correction du statut de paiement ?"
            >
              <div className="form-grid">
                <div className="field span-2">
                  <label htmlFor="payment-status-order">Commande *</label>
                  <select id="payment-status-order" name="orderId" required defaultValue="">
                    <option value="">— Choisir —</option>
                    {openOrders.map((order) => (
                      <option key={order.id} value={order.id}>
                        {order.order_number} · {paymentStatusLabels[order.payment_status]} ·{" "}
                        {adminMoney(order.total_dzd)}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="payment-status">Nouveau statut *</label>
                  <select
                    id="payment-status"
                    name="status"
                    required
                    defaultValue="paid"
                  >
                    {Object.entries(paymentStatusLabels).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="payment-status-note">Motif</label>
                  <input id="payment-status-note" name="note" maxLength={500} />
                </div>
              </div>
            </ActionForm>
          )}
        </section>
      </div>

      <section className="admin-section">
        <div className="admin-section-heading">
          <div>
            <h2>Historique des paiements</h2>
            <p>Les 100 derniers enregistrements.</p>
          </div>
        </div>
        {payments.length === 0 ? (
          <div className="admin-empty">
            <CreditCard size={24} aria-hidden="true" />
            <b>Aucun paiement</b>
            <span>Les paiements apparaîtront ici après encaissement.</span>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Commande</th>
                  <th>Date</th>
                  <th>Méthode</th>
                  <th>Statut</th>
                  <th>Référence</th>
                  <th className="num">Montant</th>
                  <th className="num">Total commande</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <tr key={payment.id}>
                    <td>
                      <Link href={`/admin/orders/${payment.order_id}`} className="primary">
                        {payment.order_number || payment.order_id.slice(0, 8)}
                      </Link>
                    </td>
                    <td>{adminDateTime(payment.created_at)}</td>
                    <td>{METHOD_LABELS[payment.method] ?? payment.method}</td>
                    <td>
                      <span
                        className={`badge badge-${payment.status === "confirmed" ? "success" : payment.status === "failed" ? "danger" : "neutral"}`}
                      >
                        {RECORD_LABELS[payment.status] ?? payment.status}
                      </span>
                    </td>
                    <td dir="ltr">{payment.reference || "—"}</td>
                    <td className="num">{adminMoney(payment.amount_dzd)}</td>
                    <td className="num">
                      {payment.order_total === null ? "—" : adminMoney(payment.order_total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {openOrders.length > 0 ? (
        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <h2>Commandes non soldées</h2>
              <p>
                Total dû calculé sur les montants réels, hors commandes annulées ou
                remboursées.
              </p>
            </div>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Commande</th>
                  <th>Statut</th>
                  <th>Paiement</th>
                  <th className="num">Total</th>
                </tr>
              </thead>
              <tbody>
                {openOrders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <Link href={`/admin/orders/${order.id}`} className="primary">
                        {order.order_number}
                      </Link>
                    </td>
                    <td>{orderStatusLabels[order.status]}</td>
                    <td>
                      <span className={`badge badge-${paymentTone(order.payment_status)}`}>
                        {paymentStatusLabels[order.payment_status]}
                      </span>
                    </td>
                    <td className="num">{adminMoney(order.total_dzd)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </>
  );
}
