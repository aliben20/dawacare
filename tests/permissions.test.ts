import { describe, expect, it } from "vitest";

import {
  ALL_PERMISSIONS,
  STAFF_ROLE_LABELS,
  permissionsForRole,
  roleHasPermission,
  type StaffRole
} from "@/lib/permissions";

const ROLES: StaffRole[] = ["owner", "admin", "pharmacist", "operations", "support"];

describe("roleHasPermission", () => {
  it("gives owner and admin every permission", () => {
    for (const permission of ALL_PERMISSIONS) {
      expect(roleHasPermission("owner", permission)).toBe(true);
      expect(roleHasPermission("admin", permission)).toBe(true);
    }
  });

  it("lets the pharmacist manage catalogue/inventory/procurement but not payments or staff", () => {
    expect(roleHasPermission("pharmacist", "catalogue.manage")).toBe(true);
    expect(roleHasPermission("pharmacist", "inventory.manage")).toBe(true);
    expect(roleHasPermission("pharmacist", "procurement.manage")).toBe(true);
    expect(roleHasPermission("pharmacist", "payments.manage")).toBe(false);
    expect(roleHasPermission("pharmacist", "staff.manage")).toBe(false);
    expect(roleHasPermission("pharmacist", "settings.manage")).toBe(false);
    expect(roleHasPermission("pharmacist", "promotions.manage")).toBe(false);
  });

  it("lets operations manage orders/logistics/payments but not staff or settings", () => {
    expect(roleHasPermission("operations", "orders.manage")).toBe(true);
    expect(roleHasPermission("operations", "delivery.manage")).toBe(true);
    expect(roleHasPermission("operations", "payments.manage")).toBe(true);
    expect(roleHasPermission("operations", "promotions.manage")).toBe(true);
    expect(roleHasPermission("operations", "staff.manage")).toBe(false);
    expect(roleHasPermission("operations", "settings.manage")).toBe(false);
    expect(roleHasPermission("operations", "audit.view")).toBe(false);
  });

  it("is read-only for support", () => {
    for (const permission of ALL_PERMISSIONS) {
      if (permission.endsWith(".manage")) {
        expect(roleHasPermission("support", permission)).toBe(false);
      }
    }
    expect(roleHasPermission("support", "orders.view")).toBe(true);
    expect(roleHasPermission("support", "customers.view")).toBe(true);
    expect(roleHasPermission("support", "delivery.view")).toBe(true);
    expect(roleHasPermission("support", "inventory.view")).toBe(false);
    expect(roleHasPermission("support", "payments.view")).toBe(false);
    expect(roleHasPermission("support", "reports.view")).toBe(false);
  });
});

describe("permissionsForRole", () => {
  it("never returns an empty permission set", () => {
    for (const role of ROLES) {
      expect(permissionsForRole(role).length).toBeGreaterThan(0);
    }
  });

  it("always includes dashboard.view and orders.view", () => {
    for (const role of ROLES) {
      expect(roleHasPermission(role, "dashboard.view")).toBe(true);
      expect(roleHasPermission(role, "orders.view")).toBe(true);
    }
  });

  it("only ever returns known permissions", () => {
    for (const role of ROLES) {
      for (const permission of permissionsForRole(role)) {
        expect(ALL_PERMISSIONS).toContain(permission);
      }
    }
  });
});

describe("STAFF_ROLE_LABELS", () => {
  it("covers every role", () => {
    for (const role of ROLES) {
      expect(STAFF_ROLE_LABELS[role]).toBeTruthy();
    }
  });
});
