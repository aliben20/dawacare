export type StaffRole = "owner" | "admin" | "pharmacist" | "operations" | "support";

export type Permission =
  | "dashboard.view"
  | "orders.view"
  | "orders.manage"
  | "customers.view"
  | "catalogue.view"
  | "catalogue.manage"
  | "inventory.view"
  | "inventory.manage"
  | "procurement.view"
  | "procurement.manage"
  | "delivery.view"
  | "delivery.manage"
  | "payments.view"
  | "payments.manage"
  | "promotions.manage"
  | "reports.view"
  | "staff.manage"
  | "audit.view"
  | "settings.manage";

export const ALL_PERMISSIONS: Permission[] = [
  "dashboard.view",
  "orders.view",
  "orders.manage",
  "customers.view",
  "catalogue.view",
  "catalogue.manage",
  "inventory.view",
  "inventory.manage",
  "procurement.view",
  "procurement.manage",
  "delivery.view",
  "delivery.manage",
  "payments.view",
  "payments.manage",
  "promotions.manage",
  "reports.view",
  "staff.manage",
  "audit.view",
  "settings.manage"
];

const ROLE_PERMISSIONS: Record<StaffRole, readonly Permission[]> = {
  owner: ALL_PERMISSIONS,
  admin: ALL_PERMISSIONS,
  pharmacist: [
    "dashboard.view",
    "orders.view",
    "orders.manage",
    "customers.view",
    "catalogue.view",
    "catalogue.manage",
    "inventory.view",
    "inventory.manage",
    "procurement.view",
    "procurement.manage",
    "delivery.view",
    "reports.view",
    "audit.view"
  ],
  operations: [
    "dashboard.view",
    "orders.view",
    "orders.manage",
    "customers.view",
    "catalogue.view",
    "inventory.view",
    "inventory.manage",
    "procurement.view",
    "procurement.manage",
    "delivery.view",
    "delivery.manage",
    "payments.view",
    "payments.manage",
    "promotions.manage",
    "reports.view"
  ],
  support: [
    "dashboard.view",
    "orders.view",
    "customers.view",
    "catalogue.view",
    "delivery.view"
  ]
};

export function roleHasPermission(role: StaffRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}

export function permissionsForRole(role: StaffRole): readonly Permission[] {
  return ROLE_PERMISSIONS[role];
}

export const STAFF_ROLE_LABELS: Record<StaffRole, string> = {
  owner: "Propriétaire",
  admin: "Administrateur",
  pharmacist: "Pharmacien",
  operations: "Opérations",
  support: "Support client"
};
