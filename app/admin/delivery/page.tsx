import Link from "next/link";
import { AlertTriangle, MapPin, Plus, Truck } from "lucide-react";

import { ActionForm } from "@/components/admin/action-form";
import {
  saveCourierAction,
  saveDeliveryZoneAction,
  saveShipmentAction
} from "@/lib/actions/admin-delivery";
import { requireAdminPage } from "@/lib/admin/guard";
import {
  adminDateTime,
  adminMoney,
  shipmentStatusLabels
} from "@/lib/admin/labels";
import { getAdminDelivery, getAdminWilayas } from "@/lib/admin/queries";
import { roleHasPermission } from "@/lib/permissions";

export const metadata = { title: "Livraisons" };

export default async function AdminDeliveryPage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const staff = await requireAdminPage("delivery.view");
  const params = await searchParams;
  const canManage = roleHasPermission(staff.role, "delivery.manage");
  const editZoneId = typeof params.editZone === "string" ? params.editZone : "";
  const editCourierId = typeof params.editCourier === "string" ? params.editCourier : "";

  const [result, wilayas] = await Promise.all([getAdminDelivery(), getAdminWilayas()]);

  if (!result.ok) {
    return (
      <div className="notice notice-error" role="alert">
        <AlertTriangle size={16} aria-hidden="true" />
        <div>
          <strong>Livraisons indisponibles</strong>
          {result.message}
        </div>
      </div>
    );
  }

  const data = result.data;
  const editingZone = data.zones.find((zone) => zone.id === editZoneId);
  const editingCourier = data.couriers.find((courier) => courier.id === editCourierId);

  return (
    <>
      <div className="admin-section-heading">
        <div>
          <h1>Livraisons</h1>
          <p>
            Zones tarifaires, transporteurs et expéditions. Les frais sont recalculés côté
            serveur à la commande.
          </p>
        </div>
        <div className="admin-heading-actions">
          <span className="badge badge-neutral">{data.zones.length} zones</span>
          <span className="badge badge-neutral">{data.couriers.length} transporteurs</span>
        </div>
      </div>

      <div className="admin-grid-2">
        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <h2>
                <MapPin size={16} aria-hidden="true" /> Zones de livraison
              </h2>
              <p>
                Chaque zone couvre une wilaya entière ou seulement les communes importées.
              </p>
            </div>
          </div>
          {data.zones.length === 0 ? (
            <div className="admin-empty">
              <MapPin size={24} aria-hidden="true" />
              <b>Aucune zone</b>
              <span>Créez une zone pour activer la livraison dans une wilaya.</span>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Zone</th>
                    <th>Wilaya</th>
                    <th className="num">Frais</th>
                    <th>Couverture</th>
                    <th>Actif</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {data.zones.map((zone) => (
                    <tr key={zone.id}>
                      <td>
                        <span className="primary">{zone.name}</span>
                        <span className="sub">
                          {zone.free_delivery_threshold_dzd
                            ? `Gratuite dès ${adminMoney(zone.free_delivery_threshold_dzd)}`
                            : "Sans franco"}
                        </span>
                      </td>
                      <td>
                        {zone.wilaya_code} · {zone.wilaya_name_fr || "—"}
                      </td>
                      <td className="num">{adminMoney(zone.fee_dzd)}</td>
                      <td>
                        {zone.covers_all_communes
                          ? "Toutes communes"
                          : `${zone.commune_ids.length} commune(s)`}
                      </td>
                      <td>{zone.is_active ? "Oui" : "Non"}</td>
                      <td className="actions">
                        {canManage ? (
                          <Link href={`/admin/delivery?editZone=${zone.id}#zone-form`}>
                            Modifier
                          </Link>
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {canManage ? (
          <section className="admin-section" id="zone-form">
            <div className="admin-section-heading">
              <div>
                <h2>{editingZone ? "Modifier la zone" : "Nouvelle zone"}</h2>
                <p>
                  Les 1 541 communes officielles (69 wilayas) sont disponibles. Laissez
                  « couvre toutes les communes » ou indiquez les identifiants des communes
                  couvertes par cette zone.
                </p>
              </div>
              {editingZone ? (
                <Link href="/admin/delivery" className="admin-link">
                  Annuler
                </Link>
              ) : null}
            </div>
            <ActionForm
              action={saveDeliveryZoneAction}
              submitLabel={editingZone ? "Enregistrer" : "Créer la zone"}
              hiddenFields={editingZone ? { id: editingZone.id } : undefined}
            >
              <div className="form-grid">
                <div className="field span-2">
                  <label htmlFor="zone-name">Nom de la zone *</label>
                  <input
                    id="zone-name"
                    name="name"
                    defaultValue={editingZone?.name ?? ""}
                    maxLength={120}
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="zone-wilaya">Wilaya *</label>
                  <select
                    id="zone-wilaya"
                    name="wilayaCode"
                    defaultValue={String(editingZone?.wilaya_code ?? "")}
                    required
                  >
                    <option value="">— Choisir —</option>
                    {(wilayas.ok ? wilayas.data : []).map((wilaya) => (
                      <option key={wilaya.code} value={wilaya.code}>
                        {wilaya.code} · {wilaya.name_fr}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="zone-fee">Frais de livraison (DZD) *</label>
                  <input
                    id="zone-fee"
                    name="feeDzd"
                    type="number"
                    min={0}
                    step="0.01"
                    defaultValue={editingZone?.fee_dzd ?? 0}
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="zone-free">Livraison gratuite dès (DZD)</label>
                  <input
                    id="zone-free"
                    name="freeThresholdDzd"
                    type="number"
                    min={0}
                    step="0.01"
                    defaultValue={editingZone?.free_delivery_threshold_dzd ?? ""}
                  />
                </div>
                <div className="field">
                  <label htmlFor="zone-min">Minimum de commande (DZD)</label>
                  <input
                    id="zone-min"
                    name="minOrderDzd"
                    type="number"
                    min={0}
                    step="0.01"
                    defaultValue={editingZone?.min_order_dzd ?? ""}
                  />
                </div>
                <div className="field">
                  <label htmlFor="zone-days-min">Délai minimum (jours)</label>
                  <input
                    id="zone-days-min"
                    name="estimatedDaysMin"
                    type="number"
                    min={0}
                    max={60}
                    step={1}
                    defaultValue={editingZone?.estimated_days_min ?? ""}
                  />
                </div>
                <div className="field">
                  <label htmlFor="zone-days-max">Délai maximum (jours)</label>
                  <input
                    id="zone-days-max"
                    name="estimatedDaysMax"
                    type="number"
                    min={0}
                    max={60}
                    step={1}
                    defaultValue={editingZone?.estimated_days_max ?? ""}
                  />
                </div>
                <div className="field span-2">
                  <label htmlFor="zone-communes">Identifiants de communes</label>
                  <input
                    id="zone-communes"
                    name="communeIds"
                    defaultValue={editingZone?.commune_ids.join(", ") ?? ""}
                    placeholder="Ex. 101, 102, 103"
                  />
                  <small>
                    Séparés par des virgules. Ignoré si « couvre toutes les communes » est
                    coché.
                  </small>
                </div>
              </div>
              <div className="checkbox-grid">
                <label className="checkbox-row">
                  <input
                    type="checkbox"
                    name="coversAllCommunes"
                    defaultChecked={editingZone ? editingZone.covers_all_communes : true}
                  />
                  Couvre toutes les communes
                </label>
                <label className="checkbox-row">
                  <input
                    type="checkbox"
                    name="isActive"
                    defaultChecked={editingZone ? editingZone.is_active : true}
                  />
                  Zone active
                </label>
              </div>
            </ActionForm>
          </section>
        ) : null}
      </div>

      <div className="admin-grid-2">
        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <h2>
                <Truck size={16} aria-hidden="true" /> Transporteurs
              </h2>
              <p>Transporteurs et modèles d’URL de suivi.</p>
            </div>
          </div>
          {data.couriers.length === 0 ? (
            <div className="admin-empty">
              <Truck size={24} aria-hidden="true" />
              <b>Aucun transporteur</b>
              <span>Ajoutez un transporteur pour créer des expéditions.</span>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Transporteur</th>
                    <th>Téléphone</th>
                    <th>Actif</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {data.couriers.map((courier) => (
                    <tr key={courier.id}>
                      <td>
                        <span className="primary">{courier.name}</span>
                        {courier.tracking_url_template ? (
                          <span className="sub">{courier.tracking_url_template}</span>
                        ) : null}
                      </td>
                      <td dir="ltr">{courier.phone || "—"}</td>
                      <td>{courier.is_active ? "Oui" : "Non"}</td>
                      <td className="actions">
                        {canManage ? (
                          <Link href={`/admin/delivery?editCourier=${courier.id}#courier-form`}>
                            Modifier
                          </Link>
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {canManage ? (
          <section className="admin-section" id="courier-form">
            <div className="admin-section-heading">
              <div>
                <h2>
                  {editingCourier ? "Modifier le transporteur" : "Nouveau transporteur"}
                </h2>
                <p>Le modèle de suivi doit être une URL https contenant {"{tracking}"}.</p>
              </div>
              {editingCourier ? (
                <Link href="/admin/delivery" className="admin-link">
                  Annuler
                </Link>
              ) : null}
            </div>
            <ActionForm
              action={saveCourierAction}
              submitLabel={editingCourier ? "Enregistrer" : "Créer le transporteur"}
              hiddenFields={editingCourier ? { id: editingCourier.id } : undefined}
            >
              <div className="form-grid">
                <div className="field span-2">
                  <label htmlFor="courier-name">Nom *</label>
                  <input
                    id="courier-name"
                    name="name"
                    defaultValue={editingCourier?.name ?? ""}
                    maxLength={120}
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="courier-phone">Téléphone</label>
                  <input
                    id="courier-phone"
                    name="phone"
                    type="tel"
                    dir="ltr"
                    defaultValue={editingCourier?.phone ?? ""}
                    maxLength={24}
                  />
                </div>
                <div className="field">
                  <label htmlFor="courier-template">Modèle d’URL de suivi</label>
                  <input
                    id="courier-template"
                    name="trackingUrlTemplate"
                    type="url"
                    dir="ltr"
                    placeholder="https://…/{tracking}"
                    defaultValue={editingCourier?.tracking_url_template ?? ""}
                    maxLength={500}
                  />
                </div>
              </div>
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  name="isActive"
                  defaultChecked={editingCourier ? editingCourier.is_active : true}
                />
                Transporteur actif
              </label>
            </ActionForm>
          </section>
        ) : null}
      </div>

      <section className="admin-section">
        <div className="admin-section-heading">
          <div>
            <h2>Expéditions</h2>
            <p>
              Le statut d’expédition est distinct du statut de commande. Les deux doivent
              rester cohérents.
            </p>
          </div>
        </div>

        {data.shipments.length === 0 ? (
          <div className="admin-empty">
            <Truck size={24} aria-hidden="true" />
            <b>Aucune expédition</b>
            <span>Créez une expédition depuis le formulaire ci-dessous.</span>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Commande</th>
                  <th>Transporteur</th>
                  <th>Suivi</th>
                  <th>Statut</th>
                  <th className="num">Frais</th>
                  <th>Créée</th>
                </tr>
              </thead>
              <tbody>
                {data.shipments.map((shipment) => (
                  <tr key={shipment.id}>
                    <td>
                      <Link
                        href={`/admin/orders/${shipment.order_id}`}
                        className="primary"
                      >
                        {shipment.order_number || shipment.order_id.slice(0, 8)}
                      </Link>
                    </td>
                    <td>{shipment.courier_name || "—"}</td>
                    <td dir="ltr">{shipment.tracking_number || "—"}</td>
                    <td>{shipmentStatusLabels[shipment.status]}</td>
                    <td className="num">
                      {shipment.fee_dzd === null ? "—" : adminMoney(shipment.fee_dzd)}
                    </td>
                    <td>{adminDateTime(shipment.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {canManage ? (
          <div className="admin-subsection">
            <h3>
              <Plus size={15} aria-hidden="true" /> Créer ou mettre à jour une expédition
            </h3>
            {data.orders.length === 0 ? (
              <p className="admin-muted">
                Aucune commande confirmée, en préparation ou expédiée. Une expédition se crée
                après confirmation de la commande.
              </p>
            ) : (
              <ActionForm
                action={saveShipmentAction}
                submitLabel="Enregistrer l’expédition"
                confirmMessage="Enregistrer cette expédition pour la commande sélectionnée ?"
              >
                <div className="form-grid">
                  <div className="field">
                    <label htmlFor="shipment-order">Commande *</label>
                    <select id="shipment-order" name="orderId" required defaultValue="">
                      <option value="">— Choisir —</option>
                      {data.orders.map((order) => (
                        <option key={order.id} value={order.id}>
                          {order.order_number} · {order.delivery_recipient} ·{" "}
                          {order.commune_name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="shipment-courier">Transporteur</label>
                    <select id="shipment-courier" name="courierId" defaultValue="">
                      <option value="">— Aucun —</option>
                      {data.couriers.map((courier) => (
                        <option key={courier.id} value={courier.id}>
                          {courier.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="shipment-tracking">Numéro de suivi</label>
                    <input
                      id="shipment-tracking"
                      name="trackingNumber"
                      dir="ltr"
                      maxLength={120}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="shipment-status">Statut *</label>
                    <select
                      id="shipment-status"
                      name="status"
                      required
                      defaultValue="pending"
                    >
                      {Object.entries(shipmentStatusLabels).map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="shipment-fee">Frais réels (DZD)</label>
                    <input
                      id="shipment-fee"
                      name="feeDzd"
                      type="number"
                      min={0}
                      step="0.01"
                    />
                  </div>
                  <div className="field span-2">
                    <label htmlFor="shipment-notes">Notes</label>
                    <textarea
                      id="shipment-notes"
                      name="notes"
                      maxLength={500}
                      rows={2}
                    />
                  </div>
                </div>
              </ActionForm>
            )}
          </div>
        ) : null}
      </section>
    </>
  );
}
