import Link from "next/link";
import { AlertTriangle, Truck } from "lucide-react";

import { ActionForm } from "@/components/admin/action-form";
import { saveSupplierAction } from "@/lib/actions/admin-procurement";
import { requireAdminPage } from "@/lib/admin/guard";
import { adminDate } from "@/lib/admin/labels";
import { getAdminSuppliers } from "@/lib/admin/queries";

export const metadata = { title: "Fournisseurs" };

export default async function AdminSuppliersPage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdminPage("procurement.view");
  const params = await searchParams;
  const editId = typeof params.edit === "string" ? params.edit : "";
  const result = await getAdminSuppliers();

  if (!result.ok) {
    return (
      <div className="notice notice-error" role="alert">
        <AlertTriangle size={16} aria-hidden="true" />
        <div>{result.message}</div>
      </div>
    );
  }

  const editing = result.data.find((supplier) => supplier.id === editId);

  return (
    <>
      <div className="admin-section-heading">
        <div>
          <h1>Fournisseurs</h1>
          <p>Contacts et partenaires d’approvisionnement réels.</p>
        </div>
        <Link href="/admin/purchase-orders/new" className="button button-dark button-sm">
          Nouvelle commande d’achat
        </Link>
      </div>

      <div className="admin-grid-side">
        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <h2>
                <Truck size={16} aria-hidden="true" /> Liste des fournisseurs
              </h2>
              <p>{result.data.length} fournisseur(s).</p>
            </div>
          </div>
          {result.data.length === 0 ? (
            <div className="admin-empty">
              <Truck size={24} aria-hidden="true" />
              <b>Aucun fournisseur</b>
              <span>Ajoutez un fournisseur pour enregistrer des réceptions et achats.</span>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Fournisseur</th>
                    <th>Contact</th>
                    <th>Coordonnées</th>
                    <th>Actif</th>
                    <th>Créé</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {result.data.map((supplier) => (
                    <tr key={supplier.id}>
                      <td>
                        <span className="primary">{supplier.name}</span>
                        {supplier.address ? <span className="sub">{supplier.address}</span> : null}
                      </td>
                      <td>{supplier.contact_name || "—"}</td>
                      <td>
                        {supplier.phone ? <span dir="ltr">{supplier.phone}</span> : null}
                        {supplier.phone && supplier.email ? <br /> : null}
                        {supplier.email ? <span dir="ltr">{supplier.email}</span> : null}
                        {!supplier.phone && !supplier.email ? "—" : null}
                      </td>
                      <td>{supplier.is_active ? "Oui" : "Non"}</td>
                      <td>{adminDate(supplier.created_at)}</td>
                      <td className="actions">
                        <Link href={`/admin/suppliers?edit=${supplier.id}`}>Modifier</Link>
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
              <h2>{editing ? "Modifier le fournisseur" : "Nouveau fournisseur"}</h2>
              <p>Les coordonnées sont facultatives mais utiles aux achats.</p>
            </div>
            {editing ? (
              <Link href="/admin/suppliers" className="admin-link">
                Annuler
              </Link>
            ) : null}
          </div>
          <ActionForm
            action={saveSupplierAction}
            submitLabel={editing ? "Enregistrer" : "Créer le fournisseur"}
            hiddenFields={editing ? { id: editing.id } : undefined}
          >
            <div className="form-grid">
              <div className="field span-2">
                <label htmlFor="supplier-name">Nom *</label>
                <input
                  id="supplier-name"
                  name="name"
                  defaultValue={editing?.name ?? ""}
                  maxLength={160}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="supplier-contact">Contact</label>
                <input
                  id="supplier-contact"
                  name="contactName"
                  defaultValue={editing?.contact_name ?? ""}
                  maxLength={120}
                />
              </div>
              <div className="field">
                <label htmlFor="supplier-phone">Téléphone</label>
                <input
                  id="supplier-phone"
                  name="phone"
                  type="tel"
                  dir="ltr"
                  defaultValue={editing?.phone ?? ""}
                  maxLength={24}
                />
              </div>
              <div className="field span-2">
                <label htmlFor="supplier-email">E-mail</label>
                <input
                  id="supplier-email"
                  name="email"
                  type="email"
                  dir="ltr"
                  defaultValue={editing?.email ?? ""}
                  maxLength={254}
                />
              </div>
              <div className="field span-2">
                <label htmlFor="supplier-address">Adresse</label>
                <input
                  id="supplier-address"
                  name="address"
                  defaultValue={editing?.address ?? ""}
                  maxLength={500}
                />
              </div>
              <div className="field span-2">
                <label htmlFor="supplier-notes">Notes</label>
                <textarea
                  id="supplier-notes"
                  name="notes"
                  defaultValue={editing?.notes ?? ""}
                  maxLength={1000}
                  rows={2}
                />
              </div>
            </div>
            <label className="checkbox-row">
              <input
                type="checkbox"
                name="isActive"
                defaultChecked={editing ? editing.is_active : true}
              />
              Fournisseur actif
            </label>
          </ActionForm>
        </section>
      </div>
    </>
  );
}
