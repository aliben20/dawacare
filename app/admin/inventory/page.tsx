import Link from "next/link";
import { AlertTriangle, Boxes, Search } from "lucide-react";

import { ActionForm } from "@/components/admin/action-form";
import { adjustStockAction } from "@/lib/actions/admin-inventory";
import { requireAdminPage } from "@/lib/admin/guard";
import { adminDateTime, movementLabels } from "@/lib/admin/labels";
import {
  getAdminBatches,
  getAdminInventory,
  getAdminMovements,
  getAdminSuppliers
} from "@/lib/admin/queries";
import { roleHasPermission } from "@/lib/permissions";

export const metadata = { title: "Inventaire" };

export default async function AdminInventoryPage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const staff = await requireAdminPage("inventory.view");
  const params = await searchParams;
  const canManage = roleHasPermission(staff.role, "inventory.manage");
  const search = typeof params.q === "string" ? params.q.trim().slice(0, 80) : "";
  const lowOnly = params.low === "1";

  const [inventory, movements, suppliers, batches] = await Promise.all([
    getAdminInventory({ search, lowOnly }),
    getAdminMovements(60),
    getAdminSuppliers(),
    getAdminBatches({ includeEmpty: false })
  ]);

  return (
    <>
      <div className="admin-section-heading">
        <div>
          <h1>Inventaire</h1>
          <p>
            Stock physique, réservé et disponible. Chaque mouvement est tracé et audité.
          </p>
        </div>
        <div className="admin-heading-actions">
          <Link
            href={lowOnly ? "/admin/inventory" : "/admin/inventory?low=1"}
            className="button button-outline button-sm"
          >
            {lowOnly ? "Tout le stock" : "Stock bas uniquement"}
          </Link>
          <Link href="/admin/batches" className="button button-outline button-sm">
            Lots & expiration
          </Link>
        </div>
      </div>

      <div className="admin-toolbar">
        <form action="/admin/inventory" method="get" role="search" className="search">
          <label className="sr-only" htmlFor="admin-inventory-search">
            Rechercher un produit
          </label>
          <Search size={15} aria-hidden="true" />
          <input
            id="admin-inventory-search"
            type="search"
            name="q"
            defaultValue={search}
            maxLength={80}
            placeholder="Nom ou SKU…"
          />
          {lowOnly ? <input type="hidden" name="low" value="1" /> : null}
          <button type="submit" className="button button-outline button-sm">
            Rechercher
          </button>
        </form>
      </div>

      {!inventory.ok ? (
        <div className="notice notice-error" role="alert">
          <AlertTriangle size={16} aria-hidden="true" />
          <div>
            <strong>Inventaire indisponible</strong>
            {inventory.message}
          </div>
        </div>
      ) : (
        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <h2>
                <Boxes size={16} aria-hidden="true" /> Niveaux de stock
              </h2>
              <p>
                {inventory.data.length} produit{inventory.data.length > 1 ? "s" : ""}
                {lowOnly ? " sous le seuil" : ""}.
              </p>
            </div>
          </div>
          {inventory.data.length === 0 ? (
            <div className="admin-empty">
              <Boxes size={24} aria-hidden="true" />
              <b>Aucun produit</b>
              <span>
                {search || lowOnly
                  ? "Aucun résultat pour ces filtres."
                  : "Créez des produits pour gérer leur stock."}
              </span>
              <Link href="/admin/products/new" className="button button-outline button-sm">
                Nouveau produit
              </Link>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Produit</th>
                    <th>Catégorie</th>
                    <th className="num">Physique</th>
                    <th className="num">Réservé</th>
                    <th className="num">Disponible</th>
                    <th className="num">Seuil</th>
                    <th>État</th>
                  </tr>
                </thead>
                <tbody>
                  {inventory.data.map((row) => {
                    const low = row.available_quantity <= row.low_stock_threshold;
                    return (
                      <tr key={row.product_id}>
                        <td>
                          <span className="primary">{row.name_fr}</span>
                          <span className="sub">{row.sku}</span>
                        </td>
                        <td>{row.category_name || "—"}</td>
                        <td className="num">{row.physical_quantity}</td>
                        <td className="num">{row.reserved_quantity}</td>
                        <td className="num">
                          <b>{row.available_quantity}</b>
                        </td>
                        <td className="num">{row.low_stock_threshold}</td>
                        <td>
                          <span className={`badge badge-${low ? "danger" : "success"}`}>
                            {low ? "Stock bas" : "OK"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {canManage ? (
        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <h2>Enregistrer un mouvement</h2>
              <p>
                Les réceptions exigent un lot et une date d’expiration. Les sorties manuelles
                ne peuvent pas descendre sous le stock réservé.
              </p>
            </div>
          </div>
          <ActionForm
            action={adjustStockAction}
            submitLabel="Enregistrer le mouvement"
            confirmMessage="Confirmer ce mouvement de stock ?"
          >
            <div className="form-grid">
              <div className="field span-2">
                <label htmlFor="stock-product">Produit *</label>
                <select id="stock-product" name="productId" required defaultValue="">
                  <option value="">— Choisir un produit —</option>
                  {(inventory.ok ? inventory.data : []).map((row) => (
                    <option key={row.product_id} value={row.product_id}>
                      {row.sku} · {row.name_fr} ({row.available_quantity} dispo.)
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="stock-type">Type de mouvement *</label>
                <select id="stock-type" name="movementType" required defaultValue="receipt">
                  <option value="receipt">Réception fournisseur</option>
                  <option value="adjustment">Ajustement d’inventaire</option>
                  <option value="damage">Avarie / perte</option>
                  <option value="return">Retour client</option>
                  <option value="transfer">Transfert</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="stock-direction">Sens *</label>
                <select id="stock-direction" name="direction" required defaultValue="increase">
                  <option value="increase">Augmenter</option>
                  <option value="decrease">Diminuer</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="stock-quantity">Quantité *</label>
                <input
                  id="stock-quantity"
                  name="quantity"
                  type="number"
                  min={1}
                  step={1}
                  defaultValue={1}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="stock-batch-number">Numéro de lot</label>
                <input id="stock-batch-number" name="batchNumber" maxLength={80} />
                <small>Obligatoire pour une réception.</small>
              </div>
              <div className="field">
                <label htmlFor="stock-expiry">Date d’expiration</label>
                <input id="stock-expiry" name="expiryDate" type="date" />
                <small>Obligatoire pour une réception.</small>
              </div>
              <div className="field">
                <label htmlFor="stock-batch">Lot à décrémenter</label>
                <select id="stock-batch" name="batchId" defaultValue="">
                  <option value="">— Aucun / FIFO —</option>
                  {(batches.ok ? batches.data : []).map((batch) => (
                    <option key={batch.id} value={batch.id}>
                      {batch.product_sku} · {batch.batch_number} · {batch.quantity_remaining} restant
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="stock-supplier">Fournisseur</label>
                <select id="stock-supplier" name="supplierId" defaultValue="">
                  <option value="">— Aucun —</option>
                  {(suppliers.ok ? suppliers.data : []).map((supplier) => (
                    <option key={supplier.id} value={supplier.id}>
                      {supplier.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field span-2">
                <label htmlFor="stock-note">Note</label>
                <textarea id="stock-note" name="note" maxLength={500} rows={2} />
              </div>
            </div>
          </ActionForm>
        </section>
      ) : null}

      <section className="admin-section">
        <div className="admin-section-heading">
          <div>
            <h2>Derniers mouvements</h2>
            <p>Journal append-only alimenté par les réceptions, réservations et ventes.</p>
          </div>
        </div>
        {!movements.ok ? (
          <div className="notice notice-error" role="alert">
            <AlertTriangle size={15} aria-hidden="true" />
            <div>{movements.message}</div>
          </div>
        ) : movements.data.length === 0 ? (
          <div className="admin-empty">
            <b>Aucun mouvement</b>
            <span>Les mouvements apparaîtront après une réception ou une commande.</span>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Produit</th>
                  <th>Type</th>
                  <th className="num">Physique</th>
                  <th className="num">Réservé</th>
                  <th>Par</th>
                  <th>Note</th>
                </tr>
              </thead>
              <tbody>
                {movements.data.map((movement) => (
                  <tr key={movement.id}>
                    <td>{adminDateTime(movement.created_at)}</td>
                    <td>
                      <span className="primary">{movement.product_name}</span>
                      <span className="sub">{movement.product_sku}</span>
                    </td>
                    <td>{movementLabels[movement.movement_type]}</td>
                    <td className="num">{signed(movement.physical_delta)}</td>
                    <td className="num">{signed(movement.reserved_delta)}</td>
                    <td>{movement.actor_email || "—"}</td>
                    <td>{movement.note || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}

function signed(value: number): string {
  if (!value) return "—";
  return value > 0 ? `+${value}` : String(value);
}
