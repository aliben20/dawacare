import type { Dictionary } from "@/lib/i18n/dictionary";

const errorKeys = [
  "auth_required",
  "forbidden",
  "mfa_required",
  "not_configured",
  "database",
  "invalid_input",
  "invalid_credentials",
  "email_not_confirmed",
  "rate_limited",
  "checkout_unavailable",
  "delivery_unavailable",
  "delivery_min_order",
  "out_of_stock",
  "insufficient_stock",
  "product_unavailable",
  "product_not_sellable_online",
  "address_not_found",
  "invalid_commune",
  "promo_invalid",
  "promo_min_order",
  "order_not_found",
  "order_cannot_be_cancelled",
  "paid_order_requires_support",
  "expired_batch_present",
  "stock_state_invalid",
  "invalid_order_transition",
  "zero_quantity",
  "invalid_movement",
  "stock_below_reserved",
  "password_mismatch",
  "weak_password",
  "duplicate_email",
  "upload_invalid",
  "upload_too_large",
  "session_expired",
  "last_owner",
  "already_cancelled"
] as const;

export type AppErrorKey = (typeof errorKeys)[number] | "generic";

export function errorKeyFromMessage(message: string | null | undefined): AppErrorKey {
  if (!message) return "generic";
  const upper = message.toUpperCase();
  for (const key of errorKeys) {
    if (upper.includes(key.toUpperCase())) return key;
  }
  if (upper.includes("AUTH_REQUIRED") || upper.includes("JWT")) return "auth_required";
  if (upper.includes("INVALID_CREDENTIALS")) return "invalid_credentials";
  if (upper.includes("EMAIL_NOT_CONFIRMED")) return "email_not_confirmed";
  if (upper.includes("RATE")) return "rate_limited";
  if (upper.includes("FORBIDDEN")) return "forbidden";
  return "generic";
}

export function translateError(
  message: string | null | undefined,
  t: Dictionary
): string {
  return t.errors[errorKeyFromMessage(message)];
}

export function translateErrorKey(key: AppErrorKey, t: Dictionary): string {
  return t.errors[key];
}
