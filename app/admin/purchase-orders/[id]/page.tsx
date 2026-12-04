import Link from "next/link";
import { AlertTriangle, ArrowLeft, ClipboardList, PackageCheck } from "lucide-react";

import { ActionForm } from "@/components/admin/action-form";
import {
  receivePurchaseOrderAction,
  setPurchaseOrderStatusAction
} from "@/lib/actions/admin-procurement";
import { requireAdminPage } from "@/lib/admin/guard";
import {
  adminDate,
  adminMoney,
  purchaseOrderStatusLabels
} from "@/lib/admin/labels";
import { getAdminPurchaseOrderDetail } from "@/lib/admin/queries";

export const metadata = { title: "Commande d’achat" };

export default async function PurchaseOrderDetailPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdminPage("procurement.view");
  const { id } = await params;

  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return (
      <div className="admin-empty">
        <b>Commande introuvable</b>
        <Link href="/admin/purchase-orders" className="button button-outline button-sm">
          Retour aux achats
        </Link>
      </div>
    );
  }

  const result = await getAdminPurchaseOrderDetail(id);
  if (!result.ok) {
    return (
      <div className="notice notice-error" role="alert">
        <AlertTriangle size={16} aria-hidden="true" />
        <div>{result.message}</div>
      </div>
    );
  }
  if (!result.data) {
    return (
      <div className="admin-empty">
        <ClipboardList size={26} aria-hidden="true" />
        <b>Commande introuvable</b>
        <span>Cette commande d’achat n’existe pas ou a été supprimée.</span>
        <Link href="/admin/purchase-orders" className="button button-outline button-sm">
          Retour aux achats
        </Link>
      </div>
    );
  }

  const po = result.data;
  const canReceive = ["ordered", "partially_received"].includes(po.status);
  const openLines = po.lines.filter((line) => line.received_quantity < line.quantity);

  return (
    <>
      <div className="admin-section-heading">
        <div>
          <Link href="/admin/purchase-orders" className="admin-link">
            <ArrowLeft size={13} aria-hidden="true" /> Toutes les commandes d’achat
          </Link>
          <h1>{po.po_number}</h1>
          <p>
            {po.supplier_name || "Fournisseur non renseigné"} · créée le{" "}
            {adminDate(po.created_at)} · attendue le {adminDate(po.expected_at)}
          </p>
        </div>
        <div className="admin-heading-actions">
          <span className={`badge badge-${po.status === "received" ? "success" : po.status === "cancelled" ? "danger" : "info"}`}>
            {purchaseOrderStatusLabels[po.status]}
          </span>
          <span className="badge badge-neutral">{adminMoney(po.total_dzd)}</span>
        </div>
      </div>

      <div className="admin-grid-2">
        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <h2>Lignes commandées</h2>
              <p>Quantités commandées et déjà reçues.</p>
            </div>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Produit</th>
                  <th className="num">Commandé</th>
                  <th className="num">Reçu</th>
                  <th className="num">Coût unitaire</th>
                  <th className="num">Total</th>
                </tr>
              </thead>
              <tbody>
                {po.lines.map((line) => (
                  <tr key={line.id}>
                    <td>
                      <span className="primary">{line.product_name}</span>
                      <span className="sub">{line.product_sku}</span>
                    </td>
                    <td className="num">{line.quantity}</td>
                    <td className="num">{line.received_quantity}</td>
                    <td className="num">{adminMoney(line.unit_cost_dzd)}</td>
                    <td className="num">
                      {adminMoney(line.unit_cost_dzd * line.quantity)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {po.notes ? (
            <p className="admin-muted" style={{ whiteSpace: "pre-line", marginTop: 16 }}>
              <b>Notes :</b>
              <br />
              {po.notes}
            </p>
          ) : null}
        </section>

        <div>
          <section className="admin-section">
            <div className="admin-section-heading">
              <div>
                <h2>
                  <PackageCheck size={16} aria-hidden="true" /> Réception
                </h2>
                <p>
                  Saisissez les quantités réellement reçues avec un numéro de lot et une date
                  d’expiration.
                </p>
              </div>
            </div>

            {!canReceive ? (
              <p className="admin-muted">
                Cette commande n’est plus réceptionnable. Les réceptions déjà enregistrées
                restent visibles dans l’inventaire et les lots.
              </p>
            ) : openLines.length === 0 ? (
              <p className="admin-muted">Toutes les lignes sont déjà reçues.</p>
            ) : (
              <ActionForm
                action={receivePurchaseOrderAction}
                submitLabel="Enregistrer la réception"
                hiddenFields={{ id: po.id }}
                confirmMessage="Confirmer la réception des quantités saisies ? Cette action met à jour le stock et crée des lots."
              >
                {openLines.map((line) => (
                  <div className="po-receive-line" key={line.id}>
                    <div className="po-receive-heading">
                      <b>{line.product_name}</b>
                      <span>
                        {line.product_sku} · reste {line.quantity - line.received_quantity}
                      </span>
                    </div>
                    <div className="form-grid">
                      <div className="field">
                        <label htmlFor={`receive-${line.id}`}>Quantité reçue</label>
                        <input
                          id={`receive-${line.id}`}
                          name={`receive_${line.id}`}
                          type="number"
                          min={0}
                          max={line.quantity - line.received_quantity}
                          step={1}
                          defaultValue={0}
                        />
                      </div>
                      <div className="field">
                        <label htmlFor={`batch-${line.id}`}>Numéro de lot</label>
                        <input
                          id={`batch-${line.id}`}
                          name={`batch_${line.id}`}
                          maxLength={80}
                        />
                      </div>
                      <div className="field span-2">
                        <label htmlFor={`expiry-${line.id}`}>Date d’expiration</label>
                        <input
                          id={`expiry-${line.id}`}
                          name={`expiry_${line.id}`}
                          type="date"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </ActionForm>
            )}
          </section>

          {po.status === "ordered" ? (
            <section className="admin-section">
              <div className="admin-section-heading">
                <div>
                  <h2>Annulation</h2>
                  <p>Une commande non réceptionnée peut être annulée.</p>
                </div>
              </div>
              <ActionForm
                action={setPurchaseOrderStatusAction}
                submitLabel="Annuler la commande"
                danger
                hiddenFields={{ id: po.id, status: "cancelled" }}
                confirmMessage="Annuler définitivement cette commande d’achat ?"
              >
                <p className="admin-muted">
                  L’annulation ne touche pas au stock existant. Elle est enregistrée dans le
                  journal d’audit.
                </p>
              </ActionForm>
            </section>
          ) : null}
        </div>
      </div>
    </>
  );
}
