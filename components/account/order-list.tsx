import Link from "next/link";

import { OrderStatusBadge } from "@/components/ui/status-badge";
import { formatDate, formatDzd } from "@/lib/format";
import type { Dictionary } from "@/lib/i18n/dictionary";
import type { Locale, Order } from "@/lib/types";

export function OrderList({
  orders,
  t,
  locale
}: {
  orders: Order[];
  t: Dictionary;
  locale: Locale;
}) {
  return (
    <div className="order-list">
      {orders.map((order) => (
        <div className="order-list-row" key={order.id}>
          <div>
            <b>{order.order_number}</b>
            <small>{formatDate(order.created_at, locale)}</small>
          </div>
          <OrderStatusBadge status={order.status} t={t} />
          <span className="mono">{formatDzd(order.total_dzd, locale)}</span>
          <Link href={`/account/orders/${order.id}`} className="text-link">
            {t.account.viewOrder}
          </Link>
        </div>
      ))}
    </div>
  );
}
