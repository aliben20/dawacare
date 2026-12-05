"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Copy,
  MapPin,
  MessageCircle,
  Package,
  ShieldCheck
} from "lucide-react";

import type { DemoOrderSnapshot } from "@/lib/actions/checkout";
import { formatDateTime, formatDzd } from "@/lib/format";
import type { Dictionary } from "@/lib/i18n/dictionary";
import type { Locale } from "@/lib/types";

/**
 * Preview-mode order confirmation. The order was validated server-side but is
 * stored locally in the browser only (no database in preview mode).
 */
export function DemoOrderView({
  orderId,
  locale,
  t,
  whatsappDigits,
  placed
}: {
  orderId: string;
  locale: Locale;
  t: Dictionary;
  whatsappDigits: string;
  placed: boolean;
}) {
  const [snapshot, setSnapshot] = useState<DemoOrderSnapshot | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      try {
        const raw = window.localStorage.getItem(`dawacare_demo_order_${orderId}`);
        if (raw) setSnapshot(JSON.parse(raw) as DemoOrderSnapshot);
      } catch {
        setSnapshot(null);
      } finally {
        if (!cancelled) setLoaded(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [orderId]);

  if (!loaded) {
    return (
      <div className="catalog-state" role="status">
        <p>{t.common.loading}</p>
      </div>
    );
  }

  if (!snapshot) {
    return (
      <div className="empty-page">
        <span className="empty-icon" aria-hidden="true">
          <Package size={24} />
        </span>
        <h1>{t.order.notFound}</h1>
        <p>{t.demo.orderNotLocal}</p>
        <Link href="/shop" className="button button-outline">
          {t.cart.browse}
        </Link>
      </div>
    );
  }

  function orderMessage(): string {
    const lines = snapshot!.items.map(
      (item) => `• ${item.name} × ${item.quantity} — ${formatDzd(item.lineTotalDzd, locale)}`
    );
    const header =
      locale === "ar"
        ? "مرحبًا داوكار، أود تأكيد طلبي:"
        : locale === "en"
          ? "Hello DAWACARE, I would like to confirm my order:"
          : "Bonjour DAWACARE, je souhaite confirmer ma commande :";
    const address =
      locale === "ar"
        ? `العنوان: ${snapshot!.delivery.addressLine}، ${snapshot!.delivery.wilayaName}`
        : locale === "en"
          ? `Address: ${snapshot!.delivery.addressLine}, ${snapshot!.delivery.wilayaName}`
          : `Adresse : ${snapshot!.delivery.addressLine}, ${snapshot!.delivery.wilayaName}`;
    const footer =
      locale === "ar"
        ? `الاسم: ${snapshot!.delivery.recipientName} — الهاتف: ${snapshot!.delivery.phone} — الدفع عند الاستلام`
        : locale === "en"
          ? `Name: ${snapshot!.delivery.recipientName} — Phone: ${snapshot!.delivery.phone} — Cash on delivery`
          : `Nom : ${snapshot!.delivery.recipientName} — Tél : ${snapshot!.delivery.phone} — Paiement à la livraison`;
    return [
      header,
      `#${snapshot!.orderNumber}`,
      "",
      ...lines,
      "",
      `${locale === "ar" ? "المجموع" : locale === "en" ? "Total" : "Total"} : ${formatDzd(snapshot!.totalDzd, locale)}`,
      address,
      footer
    ].join("\n");
  }

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(orderMessage());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <>
      <div className="account-heading">
        <Link href="/account" className="text-link small">
          <ArrowLeft size={13} aria-hidden="true" /> {t.order.backToOrders}
        </Link>
        <h1>
          {t.order.title} {snapshot.orderNumber}
        </h1>
        <p>
          {t.order.placed} {formatDateTime(snapshot.createdAt, locale)}
        </p>
      </div>

      <div className="notice notice-warning" role="status" style={{ marginBottom: 16 }}>
        <ShieldCheck size={18} aria-hidden="true" />
        <div>
          <strong>{t.demo.badge}</strong>
          {t.demo.orderLocalNote}
        </div>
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
          <section className="account-card" aria-labelledby="demo-items-title">
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
              <h2 id="demo-items-title">{t.order.items}</h2>
              <span className="badge">{t.status.submitted}</span>
            </div>
            <div className="checkout-items">
              {snapshot.items.map((item) => (
                <div className="checkout-item" key={item.productId}>
                  <span>
                    <span>{item.name}</span>
                    <small>× {item.quantity}</small>
                  </span>
                  <span className="mono">{formatDzd(item.lineTotalDzd, locale)}</span>
                </div>
              ))}
            </div>
            <div className="summary-row">
              <span>{t.order.subtotal}</span>
              <span className="mono">{formatDzd(snapshot.subtotalDzd, locale)}</span>
            </div>
            <div className="summary-row">
              <span>{t.order.delivery}</span>
              <span className="mono">
                {snapshot.deliveryFeeDzd === 0 ? t.checkout.free : formatDzd(snapshot.deliveryFeeDzd, locale)}
              </span>
            </div>
            <div className="summary-row total">
              <span>{t.order.total}</span>
              <strong>{formatDzd(snapshot.totalDzd, locale)}</strong>
            </div>
          </section>

          <section className="account-card" aria-labelledby="demo-address-title">
            <h2 id="demo-address-title">{t.order.deliveryAddress}</h2>
            <p className="small" style={{ lineHeight: 1.8 }}>
              <MapPin size={13} aria-hidden="true" /> <b>{snapshot.delivery.recipientName}</b>
              <br />
              {snapshot.delivery.addressLine}
              {snapshot.delivery.landmark ? (
                <>
                  <br />
                  {snapshot.delivery.landmark}
                </>
              ) : null}
              {snapshot.delivery.communeName ? (
                <>
                  <br />
                  {snapshot.delivery.communeName}
                </>
              ) : null}
              <br />
              {snapshot.delivery.wilayaName}
              <br />
              <span dir="ltr">{snapshot.delivery.phone}</span>
            </p>
            {snapshot.customerNote ? (
              <>
                <h3>{t.order.customerNote}</h3>
                <p className="small muted" style={{ whiteSpace: "pre-line" }}>
                  {snapshot.customerNote}
                </p>
              </>
            ) : null}
          </section>
        </div>

        <aside>
          <section className="account-card" aria-labelledby="demo-contact-title">
            <h2 id="demo-contact-title">{t.order.contactTitle}</h2>
            <p className="small muted">{t.order.contactBody}</p>
            {whatsappDigits ? (
              <a
                className="whatsapp-link"
                href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(orderMessage())}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle size={16} aria-hidden="true" />
                {t.order.whatsapp}
              </a>
            ) : null}
            <button type="button" className="button button-outline" onClick={() => void copyMessage()}>
              <Copy size={15} aria-hidden="true" />
              {copied ? t.demo.copied : t.demo.copyMessage}
            </button>
            <p className="whatsapp-note">
              <ShieldCheck size={12} aria-hidden="true" /> {t.order.whatsappNote}
            </p>
          </section>

          <section className="account-card">
            <h2>{t.order.payment}</h2>
            <p>
              <span className="badge">{t.paymentStatus.unpaid}</span>
            </p>
            <p className="checkout-terms" style={{ marginTop: 10 }}>
              {t.checkout.cod}
            </p>
          </section>
        </aside>
      </div>
    </>
  );
}
