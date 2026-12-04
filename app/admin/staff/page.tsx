import Link from "next/link";
import { AlertTriangle, ShieldCheck, Users } from "lucide-react";

import { ActionForm } from "@/components/admin/action-form";
import { upsertStaffAction } from "@/lib/actions/admin-staff";
import { requireAdminPage } from "@/lib/admin/guard";
import { adminDate } from "@/lib/admin/labels";
import { getAdminStaff } from "@/lib/admin/queries";
import { STAFF_ROLE_LABELS, type StaffRole } from "@/lib/permissions";

export const metadata = { title: "Équipe & permissions" };

export default async function AdminStaffPage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdminPage("staff.manage");
  const params = await searchParams;
  const editId = typeof params.edit === "string" ? params.edit : "";
  const result = await getAdminStaff();

  if (!result.ok) {
    return (
      <div className="notice notice-error" role="alert">
        <AlertTriangle size={16} aria-hidden="true" />
        <div>
          <strong>Équipe indisponible</strong>
          {result.message}
        </div>
      </div>
    );
  }

  const editing = result.data.find((member) => member.user_id === editId);

  return (
    <>
      <div className="admin-section-heading">
        <div>
          <h1>Équipe & permissions</h1>
          <p>
            Les rôles sont stockés côté serveur et vérifiés par la base de données. Ils ne
            peuvent jamais être modifiés depuis les métadonnées utilisateur.
          </p>
        </div>
      </div>

      <div className="notice notice-info">
        <ShieldCheck size={15} aria-hidden="true" />
        <div>
          Chaque membre doit activer la double authentification (TOTP) avant d’accéder à
          l’administration. Le premier propriétaire est créé par un script SQL de confiance,
          jamais depuis cette interface.
        </div>
      </div>

      <div className="admin-grid-side">
        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <h2>
                <Users size={16} aria-hidden="true" /> Membres
              </h2>
              <p>{result.data.length} accès configuré(s).</p>
            </div>
          </div>
          {result.data.length === 0 ? (
            <div className="admin-empty">
              <Users size={24} aria-hidden="true" />
              <b>Aucun membre</b>
              <span>Ajoutez un compte existant ou invitez une adresse e-mail.</span>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Membre</th>
                    <th>Rôle</th>
                    <th>Actif</th>
                    <th>Depuis</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {result.data.map((member) => (
                    <tr key={member.user_id}>
                      <td>
                        <span className="primary">
                          {member.full_name || member.email || member.user_id.slice(0, 8)}
                        </span>
                        <span className="sub" dir="ltr">
                          {member.email || "—"}
                        </span>
                      </td>
                      <td>{STAFF_ROLE_LABELS[member.role]}</td>
                      <td>
                        <span className={`badge badge-${member.is_active ? "success" : "danger"}`}>
                          {member.is_active ? "Actif" : "Désactivé"}
                        </span>
                      </td>
                      <td>{adminDate(member.created_at)}</td>
                      <td className="actions">
                        <Link href={`/admin/staff?edit=${member.user_id}#staff-form`}>
                          Modifier
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="admin-section" id="staff-form">
          <div className="admin-section-heading">
            <div>
              <h2>{editing ? "Modifier un accès" : "Ajouter un accès"}</h2>
              <p>
                Un compte doit déjà exister, sauf si vous envoyez une invitation par e-mail.
              </p>
            </div>
            {editing ? (
              <Link href="/admin/staff" className="admin-link">
                Annuler
              </Link>
            ) : null}
          </div>
          <ActionForm
            action={upsertStaffAction}
            submitLabel={editing ? "Enregistrer" : "Créer l’accès"}
            confirmMessage="Confirmer la modification des droits d’accès ?"
            hiddenFields={
              editing
                ? { email: editing.email ?? "", isEdit: "1" }
                : undefined
            }
          >
            <div className="form-grid">
              {!editing ? (
                <div className="field span-2">
                  <label htmlFor="staff-email">Adresse e-mail *</label>
                  <input
                    id="staff-email"
                    name="email"
                    type="email"
                    dir="ltr"
                    maxLength={254}
                    required
                  />
                </div>
              ) : (
                <div className="field span-2">
                  <label>Adresse e-mail</label>
                  <input value={editing.email ?? ""} dir="ltr" disabled readOnly />
                </div>
              )}
              <div className="field">
                <label htmlFor="staff-role">Rôle *</label>
                <select
                  id="staff-role"
                  name="role"
                  defaultValue={editing?.role ?? "support"}
                  required
                >
                  {(Object.keys(STAFF_ROLE_LABELS) as StaffRole[]).map((role) => (
                    <option key={role} value={role}>
                      {STAFF_ROLE_LABELS[role]}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field span-2">
                <label className="checkbox-row">
                  <input
                    type="checkbox"
                    name="isActive"
                    defaultChecked={editing ? editing.is_active : true}
                  />
                  Accès actif
                </label>
                {!editing ? (
                  <label className="checkbox-row">
                    <input type="checkbox" name="invite" />
                    Inviter cette adresse si aucun compte n’existe
                  </label>
                ) : null}
              </div>
            </div>
            <p className="admin-muted">
              Le rôle « Propriétaire » accorde tous les droits. Protégez toujours au moins un
              propriétaire actif.
            </p>
          </ActionForm>
        </section>
      </div>
    </>
  );
}
