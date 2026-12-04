import { AlertTriangle, ShieldCheck } from "lucide-react";

import { requireAdminPage } from "@/lib/admin/guard";
import { adminDateTime } from "@/lib/admin/labels";
import { getAdminAuditLogs } from "@/lib/admin/queries";

export const metadata = { title: "Journaux d’audit" };

function preview(value: unknown): string {
  if (value === null || value === undefined) return "—";
  try {
    const text = JSON.stringify(value);
    if (text.length <= 120) return text;
    return `${text.slice(0, 117)}…`;
  } catch {
    return "—";
  }
}

export default async function AdminAuditPage() {
  await requireAdminPage("audit.view");
  const result = await getAdminAuditLogs(150);

  return (
    <>
      <div className="admin-section-heading">
        <div>
          <h1>Journaux d’audit</h1>
          <p>
            Modifications sensibles enregistrées côté serveur : commandes, stock, catalogue,
            paiements, personnel et paramètres.
          </p>
        </div>
      </div>

      {!result.ok ? (
        <div className="notice notice-error" role="alert">
          <AlertTriangle size={16} aria-hidden="true" />
          <div>
            <strong>Journaux indisponibles</strong>
            {result.message}
          </div>
        </div>
      ) : result.data.length === 0 ? (
        <section className="admin-section">
          <div className="admin-empty">
            <ShieldCheck size={26} aria-hidden="true" />
            <b>Aucun événement</b>
            <span>
              Les opérations sensibles apparaîtront ici dès qu’une action sera effectuée.
            </span>
          </div>
        </section>
      ) : (
        <section className="admin-section">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Acteur</th>
                  <th>Action</th>
                  <th>Entité</th>
                  <th>Avant</th>
                  <th>Après</th>
                  <th>IP</th>
                </tr>
              </thead>
              <tbody>
                {result.data.map((entry) => (
                  <tr key={entry.id}>
                    <td>{adminDateTime(entry.created_at)}</td>
                    <td>
                      <span className="primary">{entry.actor_email || "—"}</span>
                      <span className="sub">{entry.actor_role || "—"}</span>
                    </td>
                    <td>
                      <code className="admin-code">{entry.action}</code>
                    </td>
                    <td>
                      <span className="primary">{entry.entity_type}</span>
                      <span className="sub" dir="ltr">
                        {entry.entity_id || "—"}
                      </span>
                    </td>
                    <td>
                      <span className="admin-preview" title={preview(entry.before_data)}>
                        {preview(entry.before_data)}
                      </span>
                    </td>
                    <td>
                      <span className="admin-preview" title={preview(entry.after_data)}>
                        {preview(entry.after_data)}
                      </span>
                    </td>
                    <td dir="ltr">{entry.ip || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <div className="notice notice-info">
        <ShieldCheck size={15} aria-hidden="true" />
        <div>
          Le journal est append-only. Les valeurs sensibles ne sont jamais volontairement
          incluses dans les différences enregistrées.
        </div>
      </div>
    </>
  );
}
