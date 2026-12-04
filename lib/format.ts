import type { Locale, OrderStatus, PaymentStatus } from "@/lib/types";

const intlLocale: Record<Locale, string> = {
  fr: "fr-DZ",
  ar: "ar-DZ",
  en: "en-DZ"
};

export function formatDzd(amount: number | string | null | undefined, locale: Locale = "fr") {
  if (amount === null || amount === undefined || amount === "") return "—";
  const value = Number(amount);
  if (!Number.isFinite(value)) return "—";
  return new Intl.NumberFormat(intlLocale[locale], {
    style: "currency",
    currency: "DZD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(value);
}

export function formatNumber(value: number | null | undefined, locale: Locale = "fr") {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) return "—";
  return new Intl.NumberFormat(intlLocale[locale]).format(Number(value));
}

export function formatDate(value: string | Date | null | undefined, locale: Locale = "fr") {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(intlLocale[locale], {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(date);
}

export function formatDateTime(value: string | Date | null | undefined, locale: Locale = "fr") {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(intlLocale[locale], {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(date);
}

export function initials(name: string | null | undefined) {
  if (!name?.trim()) return "DC";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function statusTone(status: OrderStatus): string {
  switch (status) {
    case "delivered":
      return "success";
    case "cancelled":
    case "rejected":
    case "failed_delivery":
      return "danger";
    case "preparing":
    case "dispatched":
      return "info";
    case "confirmed":
      return "gold";
    default:
      return "neutral";
  }
}

export function paymentTone(status: PaymentStatus): string {
  switch (status) {
    case "paid":
      return "success";
    case "refunded":
    case "failed":
      return "danger";
    case "pending":
      return "gold";
    default:
      return "neutral";
  }
}
