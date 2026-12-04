import Link from "next/link";
import { AlertTriangle, Tag } from "lucide-react";

import { ActionForm } from "@/components/admin/action-form";
import { savePromotionAction, togglePromotionAction } from "@/lib/actions/admin-promotions";
import { requireAdminPage } from "@/lib/admin/guard";
import { adminDate, adminMoney } from "@/lib/admin/labels";
import { getAdminPromotions } from "@/lib/admin/queries";

export const metadata = { title: "Promotions" };

function localInput(value: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60_000);
  return local.toISOString().slice(0, 16);
}

export default async function AdminPromotionsPage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdminPage("promotions.manage");
  const params = await searchParams;
  const editId = typeof params.edit === "string" ? params.edit : "";
  const result = await getAdminPromotions();

  if (!result.ok) {
    return (
      <div className="notice notice-error" role="alert">
        <AlertTriangle size={16} aria-hidden="true" />
        <div>{result.message}</div>
      </div>
    );
  }

  const editing = result.data.find((promotion) => promotion.id === editId);

  return (
    <>
      <div className="admin-section-heading">
        <div>
          <h1>Promotions</h1>
          <p>
            Codes de réduction réels. L’usage est compté par la base lors des commandes.
          </p>
        </div>
      </div>

      <div className="admin-grid-side">
        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <h2>
                <Tag size={16} aria-hidden="true" /> Codes promotionnels
              </h2>
              <p>{result.data.length} code(s).</p>
            </div>
          </div>
          {result.data.length === 0 ? (
            <div className="admin-empty">
              <Tag size={24} aria-hidden="true" />
              <b>Aucune promotion</b>
              <span>Créez un code pour offrir une remise réelle.</span>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Remise</th>
                    <th>Validité</th>
                    <th className="num">Utilisations</th>
                    <th>Actif</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {result.data.map((promotion) => (
                    <tr key={promotion.id}>
                      <td>
                        <span className="primary">{promotion.code}</span>
                        {promotion.description ? (
                          <span className="sub">{promotion.description}</span>
                        ) : null}
                      </td>
                      <td>
                        {promotion.type === "percentage"
                          ? `${promotion.value} %`
                          : adminMoney(promotion.value)}
                        <span className="sub">
                          Minimum {adminMoney(promotion.min_order_dzd)}
                        </span>
                      </td>
                      <td>
                        {adminDate(promotion.starts_at)}
                        <span className="sub">
                          {promotion.ends_at
                            ? `jusqu’au ${adminDate(promotion.ends_at)}`
                            : "sans fin"}
                        </span>
                      </td>
                      <td className="num">
                        {promotion.used_count}
                        {promotion.usage_limit ? ` / ${promotion.usage_limit}` : ""}
                      </td>
                      <td>{promotion.is_active ? "Oui" : "Non"}</td>
                      <td className="actions">
                        <Link href={`/admin/promotions?edit=${promotion.id}#promotion-form`}>
                          Modifier
                        </Link>
                        <ActionForm
                          action={togglePromotionAction}
                          submitLabel={promotion.is_active ? "Désactiver" : "Activer"}
                          className="inline-action-form"
                          hiddenFields={{
                            id: promotion.id,
                            isActive: promotion.is_active ? "0" : "1"
                          }}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="admin-section" id="promotion-form">
          <div className="admin-section-heading">
            <div>
              <h2>{editing ? "Modifier la promotion" : "Nouvelle promotion"}</h2>
              <p>Le code est normalisé en majuscules.</p>
            </div>
            {editing ? (
              <Link href="/admin/promotions" className="admin-link">
                Annuler
              </Link>
            ) : null}
          </div>
          <ActionForm
            action={savePromotionAction}
            submitLabel={editing ? "Enregistrer" : "Créer la promotion"}
            hiddenFields={editing ? { id: editing.id } : undefined}
          >
            <div className="form-grid">
              <div className="field">
                <label htmlFor="promo-code">Code *</label>
                <input
                  id="promo-code"
                  name="code"
                  defaultValue={editing?.code ?? ""}
                  maxLength={40}
                  pattern="[A-Za-z0-9_-]+"
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="promo-type">Type *</label>
                <select
                  id="promo-type"
                  name="type"
                  defaultValue={editing?.type ?? "percentage"}
                  required
                >
                  <option value="percentage">Pourcentage</option>
                  <option value="fixed">Montant fixe (DZD)</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="promo-value">Valeur *</label>
                <input
                  id="promo-value"
                  name="value"
                  type="number"
                  min={0.01}
                  step="0.01"
                  defaultValue={editing?.value ?? 10}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="promo-min">Minimum de commande (DZD) *</label>
                <input
                  id="promo-min"
                  name="minOrderDzd"
                  type="number"
                  min={0}
                  step="0.01"
                  defaultValue={editing?.min_order_dzd ?? 0}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="promo-start">Début *</label>
                <input
                  id="promo-start"
                  name="startsAt"
                  type="datetime-local"
                  defaultValue={localInput(editing?.starts_at ?? null)}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="promo-end">Fin</label>
                <input
                  id="promo-end"
                  name="endsAt"
                  type="datetime-local"
                  defaultValue={localInput(editing?.ends_at ?? null)}
                />
              </div>
              <div className="field">
                <label htmlFor="promo-limit">Limite d’utilisations</label>
                <input
                  id="promo-limit"
                  name="usageLimit"
                  type="number"
                  min={1}
                  step={1}
                  defaultValue={editing?.usage_limit ?? ""}
                />
              </div>
              <div className="field span-2">
                <label htmlFor="promo-description">Description</label>
                <textarea
                  id="promo-description"
                  name="description"
                  maxLength={500}
                  rows={2}
                  defaultValue={editing?.description ?? ""}
                />
              </div>
            </div>
            <label className="checkbox-row">
              <input
                type="checkbox"
                name="isActive"
                defaultChecked={editing ? editing.is_active : true}
              />
              Promotion active
            </label>
          </ActionForm>
        </section>
      </div>
    </>
  );
}
