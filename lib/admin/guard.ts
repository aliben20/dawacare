import "server-only";

import { redirect } from "next/navigation";

import { getAdminContext, type StaffContext } from "@/lib/auth/session";
import { roleHasPermission, type Permission } from "@/lib/permissions";

export async function requireAdminPage(permission: Permission): Promise<StaffContext> {
  const context = await getAdminContext();

  if (context.state === "anonymous") redirect("/login?next=%2Fadmin");
  if (context.state === "not_staff") redirect("/");
  if (context.state === "mfa_setup_required") {
    redirect("/mfa/setup?next=%2Fadmin");
  }
  if (context.state === "mfa_required") redirect("/mfa?next=%2Fadmin");
  if (context.state !== "ready" || !context.staff) {
    redirect("/admin");
  }
  if (!roleHasPermission(context.staff.role, permission)) {
    redirect("/admin?forbidden=1");
  }
  return context.staff;
}
