import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  MapPin,
  MessageCircle,
  Package,
  ShieldCheck
} from "lucide-react";

import { CancelOrderForm } from "@/components/account/cancel-order-form";
import { DemoOrderView } from "@/components/store/demo-order-view";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/ui/status-badge";
import { getViewer } from "@/lib/auth/session";
import { formatDateTime, formatDzd } from "@/lib/format";
import { getDictionary } from "@/lib/i18n/server";
import { getCustomerOrderDetail, getPublicSettings } from "@/lib/storefront/queries";

export const metadata: Metadata = { title: "Commande" };

export default async function OrderDetailPage({
  params,
  searchParams
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const { locale, t } = await getDictionary();
  const viewer = await getViewer();
  if (!viewer.user) return null;

  const { settings } = await getPublicSettings();

  if (id.startsWith("demo_")) {
    return (
      <DemoOrderView
        orderId={id}
        locale={locale}
        t={t}
        whatsappDigits={settings.whatsapp.replace(/[^0-9]/g, "")}
        placed={query.placed === "1"}
      />
    );
  }

  const detail = await getCustomerOrderDetail(id, viewer.user.id);

  if (!detail) {
    return (
      <div className="empty-page">
        <span className="empty-icon" aria-hidden="true">
          <Package size={24} />
        </span>
        <h1>{t.order.notFound}</h1>
        <p>{t.order.notFoundBody}</p>
        <Link href="/account/orders" className="button button-outline">
          {t.order.backToOrders}
        </Link>
      </div>
    );
  }

  const { order, items, history } = detail;
  const placed = query.placed === "1";
  const canCancel =
    ["submitted", "pending_review", "confirmed"].includes(order.status) &&
    order.payment_status !== "paid";
  const whatsappDigits = settings.whatsapp.replace(/[^0-9]/g, "");
  const whatsappMessage = encodeURIComponent(
    languageMessage(locale, order.order_number)
  );

  return (
    <>
      <div className="account-heading">
        <Link href="/account/orders" className="text-link small">
          <ArrowLeft size={13} aria-hidden="true" /> {t.order.backToOrders}
        </Link>
        <h1>
          {t.order.title} {order.order_number}
        </h1>
        <p>
          {t.order.placed} {formatDateTime(order.created_at, locale)}
        </p>
      </div>

      {placed ? (
        <div className="notice notice-success" role="status" style={{ marginBottom: 16 }}>
          <CheckCircle2 size={18} aria-hidden="true" />
          <div>
            <strong>{t.order.orderPlaced}</strong>
            {t.order.orderPlacedBody}
          </div>
        </div>
      ) : null}

      <div className="order-detail-grid">
        <div>
          <section className="account-card" aria-labelledby="order-items-title">
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
              <h2 id="order-items-title">{t.order.items}</h2>
              <OrderStatusBadge status={order.status} t={t} />
            </div>
            <div className="checkout-items">
              {items.map((item) => (
                <div className="checkout-item" key={item.id}>
                  <span>
                    <span>{item.product_name}</span>
                    <small>
                      {item.sku} × {item.quantity}
                    </small>
                  </span>
                  <span className="mono">{formatDzd(item.line_total_dzd, locale)}</span>
                </div>
              ))}
            </div>
            <div className="summary-row">
              <span>{t.order.subtotal}</span>
              <span className="mono">{formatDzd(order.subtotal_dzd, locale)}</span>
            </div>
            <div className="summary-row">
              <span>{t.order.delivery}</span>
              <span className="mono">{formatDzd(order.delivery_fee_dzd, locale)}</span>
            </div>
            {order.discount_dzd > 0 ? (
              <div className="summary-row">
                <span>{t.order.discount}{order.promo_code ? ` (${order.promo_code})` : ""}</span>
                <span className="mono">−{formatDzd(order.discount_dzd, locale)}</span>
              </div>
            ) : null}
            <div className="summary-row total">
              <span>{t.order.total}</span>
              <strong>{formatDzd(order.total_dzd, locale)}</strong>
            </div>
          </section>

          <section className="account-card" aria-labelledby="order-delivery-title">
            <h2 id="order-delivery-title">{t.order.deliveryAddress}</h2>
            <p className="small" style={{ lineHeight: 1.8 }}>
              <MapPin size={13} aria-hidden="true" /> <b>{order.delivery_recipient}</b>
              <br />
              {order.address_line}
              {order.landmark ? (
                <>
                  <br />
                  {order.landmark}
                </>
              ) : null}
              <br />
              {order.commune_name} · {order.wilaya_code}
              <br />
              <span dir="ltr">{order.delivery_phone}</span>
            </p>
            {order.customer_note ? (
              <>
                <h3>{t.order.customerNote}</h3>
                <p className="small muted" style={{ whiteSpace: "pre-line" }}>
                  {order.customer_note}
                </p>
              </>
            ) : null}
          </section>

          {canCancel ? (
            <section className="account-card" aria-labelledby="order-cancel-title">
              <h2 id="order-cancel-title">{t.order.cancel}</h2>
              <CancelOrderForm orderId={order.id} t={t} />
            </section>
          ) : (
            <p className="small muted">{t.order.cancelUnavailable}</p>
          )}
        </div>

        <aside>
          <section className="account-card" aria-labelledby="order-status-title">
            <h2 id="order-status-title">{t.order.status}</h2>
            <p>
              <OrderStatusBadge status={order.status} t={t} />
            </p>
            <h3>{t.order.payment}</h3>
            <p>
              <PaymentStatusBadge status={order.payment_status} t={t} />
            </p>
            <p className="checkout-terms" style={{ marginTop: 10 }}>
              {t.order.storeCredit}
            </p>
          </section>

          <section className="account-card" aria-labelledby="order-timeline-title">
            <h2 id="order-timeline-title">{t.order.timeline}</h2>
            {history.length === 0 ? (
              <p className="small muted">{t.common.none}</p>
            ) : (
              <ol className="order-timeline">
                {history.map((entry) => (
                  <li key={entry.id} className="done">
                    <span className="dot" aria-hidden="true" />
                    <div>
                      <b>{t.status[entry.to_status]}</b>
                      <span>{formatDateTime(entry.created_at, locale)}</span>
                      {entry.note ? (
                        <span style={{ display: "block" }}>{entry.note}</span>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <section className="account-card" aria-labelledby="order-contact-title">
            <h2 id="order-contact-title">{t.order.contactTitle}</h2>
            <p className="small muted">{t.order.contactBody}</p>
            {whatsappDigits ? (
              <a
                className="whatsapp-link"
                href={`https://wa.me/${whatsappDigits}?text=${whatsappMessage}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle size={16} aria-hidden="true" />
                {t.order.whatsapp}
              </a>
            ) : (
              <p className="small muted">{t.order.whatsappUnavailable}</p>
            )}
            <p className="whatsapp-note">
              <ShieldCheck size={12} aria-hidden="true" /> {t.order.whatsappNote}
            </p>
          </section>
        </aside>
      </div>
    </>
  );
}

function languageMessage(locale: string, orderNumber: string) {
  if (locale === "ar") {
    return `مرحبًا داوكار، لدي سؤال بخصوص الطلب ${orderNumber}.`;
  }
  if (locale === "en") {
    return `Hello DAWACARE, I have a question about order ${orderNumber}.`;
  }
  return `Bonjour DAWACARE, j’ai une question concernant la commande ${orderNumber}.`;
}
