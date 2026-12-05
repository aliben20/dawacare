"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Pill, Plus, ShoppingBag, Trash2 } from "lucide-react";

import { useCart } from "@/components/cart/cart-provider";
import { formatDzd } from "@/lib/format";
import type { Dictionary } from "@/lib/i18n/dictionary";
import type { Locale } from "@/lib/types";

const FREE_DELIVERY_GUIDE = 5000;
const progressCopy: Record<Locale, { reached: string; remaining: (amount: string) => string; note: string }> = {
  fr: {
    reached: "Vous avez atteint le seuil indicatif de livraison offerte.",
    remaining: (amount) => `Plus que ${amount} pour atteindre le seuil indicatif de livraison offerte.`,
    note: "Le seuil final dépend de votre commune et sera confirmé à l’étape suivante."
  },
  ar: {
    reached: "بلغت الحد الإرشادي للتوصيل المجاني.",
    remaining: (amount) => `أضف ${amount} لبلوغ الحد الإرشادي للتوصيل المجاني.`,
    note: "يعتمد الحد النهائي على بلديتك ويتم تأكيده في الخطوة التالية."
  },
  en: {
    reached: "You have reached the indicative free-delivery threshold.",
    remaining: (amount) => `Add ${amount} to reach the indicative free-delivery threshold.`,
    note: "The final threshold depends on your commune and is confirmed at checkout."
  }
};

export function CartView({ t, locale }: { t: Dictionary; locale: Locale }) {
  const { items, hydrated, subtotal, count, updateQuantity, removeItem } = useCart();
  const remaining = Math.max(0, FREE_DELIVERY_GUIDE - subtotal);
  const deliveryProgress = Math.min(100, (subtotal / FREE_DELIVERY_GUIDE) * 100);
  const deliveryCopy = progressCopy[locale];

  if (!hydrated) {
    return <div className="store-container"><div className="catalog-state" role="status" aria-live="polite"><p>{t.common.loading}</p></div></div>;
  }

  if (items.length === 0) {
    return (
      <div className="store-container"><div className="empty-page">
        <span className="empty-icon" aria-hidden="true"><ShoppingBag size={24} /></span>
        <h1>{t.cart.emptyTitle}</h1><p>{t.cart.emptyBody}</p>
        <Link href="/shop" className="button button-dark">{t.cart.browse}</Link>
      </div></div>
    );
  }

  return (
    <div className="store-container">
      <div className="page-intro cart-intro">
        <div className="eyebrow"><span aria-hidden="true" /> {t.cart.title}</div>
        <h1>{t.cart.title}</h1>
        <p aria-live="polite">{count} {t.cart.totalItems}</p>
      </div>

      <div className="cart-shell">
        <div className="cart-list">
          {items.map((item) => (
            <div className="cart-row" key={item.productId}>
              <Link href={`/product/${item.slug}`} className="cart-thumb" tabIndex={-1} aria-hidden="true">
                {item.imageUrl ? <Image src={item.imageUrl} alt="" width={92} height={92} style={{ objectFit: "cover" }} /> : <Pill size={24} strokeWidth={1.2} aria-hidden="true" />}
              </Link>
              <div className="cart-item-details">
                <p className="cart-item-name"><Link href={`/product/${item.slug}`}>{item.name}</Link></p>
                <span className="cart-item-price">{formatDzd(item.price, locale)}</span>
                <div className="cart-item-controls">
                  <div className="qty-control">
                    <button type="button" aria-label={`${t.cart.quantity}: ${item.name} −`} onClick={() => updateQuantity(item.productId, item.quantity - 1)}><Minus size={13} aria-hidden="true" /></button>
                    <label className="sr-only" htmlFor={`qty-${item.productId}`}>{t.cart.quantity}: {item.name}</label>
                    <input id={`qty-${item.productId}`} type="number" inputMode="numeric" min={1} max={50} value={item.quantity} onChange={(event) => updateQuantity(item.productId, Number(event.target.value) || 1)} />
                    <button type="button" aria-label={`${t.cart.quantity}: ${item.name} +`} onClick={() => updateQuantity(item.productId, item.quantity + 1)}><Plus size={13} aria-hidden="true" /></button>
                  </div>
                  <button type="button" className="cart-remove text-link" aria-label={`${t.cart.remove}: ${item.name}`} onClick={() => removeItem(item.productId)}><Trash2 size={12} aria-hidden="true" /> {t.cart.remove}</button>
                </div>
              </div>
              <div className="cart-price-column">
                <div className="cart-line-total">{formatDzd(item.price * item.quantity, locale)}</div>
                <div className="cart-price-breakdown" aria-hidden="true">{formatDzd(item.price, locale)} × {item.quantity}</div>
              </div>
            </div>
          ))}
        </div>

        <aside className="cart-summary" aria-labelledby="cart-summary-title">
          <h2 id="cart-summary-title">{t.checkout.summary}</h2>
          <div className="summary-row"><span>{t.cart.subtotal}</span><span className="mono">{formatDzd(subtotal, locale)}</span></div>
          <div className="delivery-progress" aria-live="polite">
            <p>{remaining === 0 ? deliveryCopy.reached : deliveryCopy.remaining(formatDzd(remaining, locale))}</p>
            <div className="delivery-progress-track" role="progressbar" aria-valuemin={0} aria-valuemax={FREE_DELIVERY_GUIDE} aria-valuenow={Math.min(subtotal, FREE_DELIVERY_GUIDE)}>
              <div className="delivery-progress-bar" style={{ width: `${deliveryProgress}%` }} />
            </div>
            <small className="field-hint">{deliveryCopy.note}</small>
          </div>
          <div className="summary-row total"><span>{t.common.total}</span><strong>{formatDzd(subtotal, locale)}</strong></div>
          <p className="cart-note">{t.cart.deliveryNote}</p>
          <Link href="/checkout" className="button button-dark">{t.cart.checkout}</Link>
          <Link href="/shop" className="text-link cart-continue">{t.cart.continue}</Link>
          <p className="cart-note">{t.cart.priceNote}</p>
        </aside>
      </div>
    </div>
  );
}
