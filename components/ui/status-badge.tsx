import { paymentTone, statusTone } from "@/lib/format";
import type { Dictionary } from "@/lib/i18n/dictionary";
import type { OrderStatus, PaymentStatus } from "@/lib/types";

export function OrderStatusBadge({
  status,
  t
}: {
  status: OrderStatus;
  t: Dictionary;
}) {
  return <span className={`badge badge-${statusTone(status)}`}>{t.status[status]}</span>;
}

export function PaymentStatusBadge({
  status,
  t
}: {
  status: PaymentStatus;
  t: Dictionary;
}) {
  return (
    <span className={`badge badge-${paymentTone(status)}`}>{t.paymentStatus[status]}</span>
  );
}
