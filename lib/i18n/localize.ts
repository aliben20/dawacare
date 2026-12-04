import type { Locale, OrderStatus, PaymentStatus } from "@/lib/types";

type LocalizedRecord = object;

export function localizeField(
  record: LocalizedRecord | null | undefined,
  base: string,
  locale: Locale
): string {
  if (!record) return "";
  const source = record as Record<string, unknown>;
  const preferred = source[`${base}_${locale}`];
  const fallback = source[`${base}_fr`];
  const value = typeof preferred === "string" && preferred.trim() ? preferred : fallback;
  return typeof value === "string" ? value : "";
}

export const orderStatusOrder: OrderStatus[] = [
  "submitted",
  "pending_review",
  "confirmed",
  "preparing",
  "dispatched",
  "delivered",
  "rejected",
  "cancelled",
  "failed_delivery"
];

export const paymentStatusOrder: PaymentStatus[] = [
  "unpaid",
  "pending",
  "paid",
  "partially_refunded",
  "refunded",
  "failed"
];
