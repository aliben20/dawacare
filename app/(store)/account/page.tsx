import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MapPin, Package, Truck } from "lucide-react";

import { OrderList } from "@/components/account/order-list";
import { getViewer } from "@/lib/auth/session";
import { formatNumber } from "@/lib/format";
import { getDictionary } from "@/lib/i18n/server";
import { getCustomerAddresses, getCustomerOrders } from "@/lib/storefront/queries";

export const metadata: Metadata = { title: "Mon compte" };

export default async function AccountPage() {
  const { locale, t } = await getDictionary();
  const viewer = await getViewer();
  if (!viewer.user) return null;

  const [orders, addresses] = await Promise.all([
    getCustomerOrders(viewer.user.id),
    getCustomerAddresses(viewer.user.id)
  ]);

  const active = orders.filter((order) =>
    ["submitted", "pending_review", "confirmed", "preparing", "dispatched"].includes(order.status)
  );
  const delivered = orders.filter((order) => order.status === "delivered");

  return (
    <>
      <div className="account-heading">
        <div className="eyebrow">
          <span aria-hidden="true" /> {t.account.eyebrow}
        </div>
        <h1>{t.account.title}</h1>
        <p>
          {t.account.welcome}
          {viewer.profile?.full_name ? `, ${viewer.profile.full_name}` : ""}.
        </p>
      </div>

      <div className="account-stats">
        <div className="account-stat">
          <span>{t.account.orders}</span>
          <b>{formatNumber(orders.length, locale)}</b>
        </div>
        <div className="account-stat">
          <span>{t.order.status}</span>
          <b>{formatNumber(active.length, locale)}</b>
        </div>
        <div className="account-stat">
          <span>{t.status.delivered}</span>
          <b>{formatNumber(delivered.length, locale)}</b>
        </div>
      </div>

      <section className="account-card" aria-labelledby="recent-orders-title">
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
          <h2 id="recent-orders-title">{t.account.orders}</h2>
          <Link href="/account/orders" className="text-link small">
            {t.common.view} <ArrowRight size={13} aria-hidden="true" />
          </Link>
        </div>
        {orders.length === 0 ? (
          <div className="admin-empty">
            <Package size={24} aria-hidden="true" />
            <b>{t.account.noOrdersTitle}</b>
            <span>{t.account.noOrdersBody}</span>
            <Link href="/shop" className="button button-outline button-sm">
              {t.account.shopNow}
            </Link>
          </div>
        ) : (
          <OrderList orders={orders.slice(0, 3)} t={t} locale={locale} />
        )}
      </section>

      <section className="account-card" aria-labelledby="delivery-summary-title">
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
          <h2 id="delivery-summary-title">{t.account.addresses}</h2>
          <Link href="/account/addresses" className="text-link small">
            {t.common.view} <ArrowRight size={13} aria-hidden="true" />
          </Link>
        </div>
        {addresses.length === 0 ? (
          <p className="small muted" style={{ margin: 0 }}>
            {t.account.noAddresses}
          </p>
        ) : (
          <div className="address-grid">
            {addresses.slice(0, 2).map((address) => (
              <div className="address-card" key={address.id}>
                <b>
                  <MapPin size={13} aria-hidden="true" /> {address.label}
                  {address.is_default ? (
                    <span className="badge badge-success">{t.account.defaultAddress}</span>
                  ) : null}
                </b>
                <p>{address.recipient_name}</p>
                <p>
                  {address.address_line}
                  {address.landmark ? ` · ${address.landmark}` : ""}
                </p>
                <span className="small muted" dir="ltr">
                  {address.phone}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="account-card">
        <h2>{t.order.contactTitle}</h2>
        <p className="small muted" style={{ marginTop: -6 }}>
          <Truck size={13} aria-hidden="true" /> {t.order.contactBody}
        </p>
      </section>
    </>
  );
}
