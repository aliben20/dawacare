import Link from "next/link";
import { redirect } from "next/navigation";
import { AlertTriangle, ShieldCheck } from "lucide-react";

import { AdminShell } from "@/components/admin/admin-shell";
import { getAdminContext } from "@/lib/auth/session";
import { permissionsForRole } from "@/lib/permissions";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const context = await getAdminContext();

  if (context.state === "anonymous") redirect("/login?next=%2Fadmin");
  if (context.state === "not_staff") redirect("/");
  if (context.state === "mfa_setup_required") {
    redirect("/mfa/setup?next=%2Fadmin");
  }
  if (context.state === "mfa_required") redirect("/mfa?next=%2Fadmin");

  if (
    context.state === "unconfigured" ||
    context.state === "database" ||
    !context.staff
  ) {
    return (
      <div className="admin-standalone">
        <div className="admin-login-card">
          <div className="brand">
            DAWA<span className="brand-gold">CARE</span>
            <small>ESPACE ADMINISTRATION</small>
          </div>
          <span className="empty-icon" aria-hidden="true">
            <AlertTriangle size={24} />
          </span>
          <h1>Administration indisponible</h1>
          <p>
            {context.state === "database"
              ? "La base de données n’est pas encore initialisée. Appliquez les migrations Supabase puis rechargez cette page."
              : "Supabase n’est pas configuré sur ce serveur. Renseignez les variables d’environnement publiques et la clé serveur."}
          </p>
          <p className="admin-muted">
            <ShieldCheck size={13} aria-hidden="true" /> Aucun accès administrateur n’est
            accordé sans session vérifiée, rôle actif et double authentification.
          </p>
          <Link href="/" className="button button-outline button-sm">
            Retour à la boutique
          </Link>
        </div>
      </div>
    );
  }

  return (
    <AdminShell
      permissions={[...permissionsForRole(context.staff.role)]}
      staffName={context.staff.fullName}
      staffEmail={context.staff.email}
      role={context.staff.role}
    >
      {children}
    </AdminShell>
  );
}
