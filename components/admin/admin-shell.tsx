"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Activity,
  BarChart3,
  Bell,
  Boxes,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  Menu,
  Package,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Tags,
  Truck,
  Users,
  X
} from "lucide-react";

import { signOutAction } from "@/lib/actions/auth";
import { STAFF_ROLE_LABELS, type Permission, type StaffRole } from "@/lib/permissions";

const navItems = [
  { href: "/admin", label: "Vue d’ensemble", permission: "dashboard.view", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Commandes", permission: "orders.view", icon: ShoppingBag },
  { href: "/admin/customers", label: "Clients", permission: "customers.view", icon: Users },
  { href: "/admin/products", label: "Catalogue", permission: "catalogue.view", icon: Package },
  { href: "/admin/categories", label: "Catégories & marques", permission: "catalogue.view", icon: Tags },
  { href: "/admin/inventory", label: "Inventaire", permission: "inventory.view", icon: Boxes },
  { href: "/admin/batches", label: "Lots & expiration", permission: "inventory.view", icon: ClipboardList },
  { href: "/admin/suppliers", label: "Fournisseurs", permission: "procurement.view", icon: Truck },
  { href: "/admin/purchase-orders", label: "Achats", permission: "procurement.view", icon: ClipboardList },
  { href: "/admin/delivery", label: "Livraisons", permission: "delivery.view", icon: Truck },
  { href: "/admin/promotions", label: "Promotions", permission: "promotions.manage", icon: Activity },
  { href: "/admin/payments", label: "Paiements", permission: "payments.view", icon: CreditCard },
  { href: "/admin/reports", label: "Rapports", permission: "reports.view", icon: BarChart3 }
] as const;

const configItems = [
  { href: "/admin/staff", label: "Équipe & permissions", permission: "staff.manage", icon: Users },
  { href: "/admin/audit", label: "Journaux d’audit", permission: "audit.view", icon: ShieldCheck },
  { href: "/admin/settings", label: "Paramètres", permission: "settings.manage", icon: Settings }
] as const;

const sectionLabels: Record<string, string> = {
  admin: "Vue d’ensemble",
  orders: "Commandes",
  customers: "Clients",
  products: "Catalogue",
  categories: "Catégories & marques",
  inventory: "Inventaire",
  batches: "Lots & expiration",
  suppliers: "Fournisseurs",
  "purchase-orders": "Achats",
  delivery: "Livraisons",
  promotions: "Promotions",
  payments: "Paiements",
  reports: "Rapports",
  staff: "Équipe & permissions",
  audit: "Journaux d’audit",
  settings: "Paramètres"
};

export function AdminShell({
  children,
  permissions,
  staffName,
  staffEmail,
  role
}: {
  children: React.ReactNode;
  permissions: Permission[];
  staffName: string;
  staffEmail: string | null;
  role: StaffRole;
}) {
  const pathname = usePathname() || "/admin";
  const [open, setOpen] = useState(false);
  const allowed = new Set<string>(permissions);
  const primary = navItems.filter((item) => allowed.has(item.permission));
  const config = configItems.filter((item) => allowed.has(item.permission));
  const segment = pathname.split("/")[2] ?? "admin";
  const section = sectionLabels[segment] ?? "Administration";

  function linkClass(href: string) {
    const active =
      href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`);
    return `side-link ${active ? "selected" : ""}`;
  }

  return (
    <div className="admin-shell">
      {open ? (
        <button
          type="button"
          className="mobile-scrim"
          aria-label="Fermer le menu"
          onClick={() => setOpen(false)}
        />
      ) : null}
      <aside className={`admin-sidebar ${open ? "sidebar-open" : ""}`} aria-label="Navigation administration">
        <Link href="/admin" className="admin-brand">
          <span className="admin-brand-mark" aria-hidden="true">
            ✚
          </span>
          <span>
            DAWA<span>CARE</span>
            <small>ESPACE ADMINISTRATION</small>
          </span>
        </Link>
        <div className="sidebar-label">ESPACE DE TRAVAIL</div>
        <nav>
          {primary.map((item) => (
            <Link key={item.href} href={item.href} className={linkClass(item.href)}>
              <item.icon size={17} aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
        {config.length > 0 ? (
          <>
            <div className="sidebar-label management-label">CONFIGURATION</div>
            <nav>
              {config.map((item) => (
                <Link key={item.href} href={item.href} className={linkClass(item.href)}>
                  <item.icon size={17} aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              ))}
            </nav>
          </>
        ) : null}
        <div className="sidebar-bottom">
          <div className="sidebar-label">ACCÈS ÉQUIPE</div>
          <p className="admin-sidebar-footer-note">
            Les opérations privilégiées sont vérifiées côté serveur et auditées. Ce compte :{" "}
            {STAFF_ROLE_LABELS[role]}.
          </p>
          <form action={signOutAction}>
            <button type="submit" className="side-link" style={{ marginTop: 6 }}>
              <X size={16} aria-hidden="true" />
              <span>Se déconnecter</span>
            </button>
          </form>
        </div>
      </aside>

      <section className="admin-main">
        <header className="admin-topbar">
          <button
            type="button"
            className="mobile-menu"
            aria-label="Ouvrir le menu"
            aria-expanded={open}
            onClick={() => setOpen(true)}
          >
            <Menu size={20} />
          </button>
          <div className="breadcrumb" aria-label="Fil d’Ariane">
            <Link href="/admin" className="admin-breadcrumb-link">
              DAWACARE
            </Link>
            <span>/</span>
            <b>{section}</b>
          </div>
          <div className="topbar-right">
            <form className="admin-search" action="/admin/orders" method="get" role="search">
              <Search size={15} aria-hidden="true" />
              <label className="sr-only" htmlFor="admin-search-input">
                Rechercher une commande
              </label>
              <input
                id="admin-search-input"
                type="search"
                name="q"
                maxLength={120}
                placeholder="N° commande, client…"
              />
            </form>
            <span className="notification-button" aria-hidden="true">
              <Bell size={17} />
            </span>
            <div className="admin-user">
              <span className="admin-user-info">
                <b>{staffName}</b>
                <span>{STAFF_ROLE_LABELS[role]}</span>
              </span>
              <span className="top-avatar" title={staffEmail ?? undefined}>
                {staffName.slice(0, 2).toUpperCase()}
              </span>
            </div>
          </div>
        </header>
        <div className="admin-content">{children}</div>
      </section>
    </div>
  );
}
