import type { Metadata } from "next";
import Link from "next/link";
import { Package } from "lucide-react";

import { OrderList } from "@/components/account/order-list";
import { getViewer } from "@/lib/auth/session";
import { getDictionary } from "@/lib/i18n/server";
import { getCustomerOrders } from "@/lib/storefront/queries";

export const metadata: Metadata = { title: "Mes commandes" };

export default async function AccountOrdersPage() {
  const { locale, t } = await getDictionary();
  const viewer = await getViewer();
  if (!viewer.user) return null;

  const orders = await getCustomerOrders(viewer.user.id);

  return (
    <>
      <div className="account-heading">
        <div className="eyebrow">
          <span aria-hidden="true" /> {t.account.eyebrow}
        </div>
        <h1>{t.account.orders}</h1>
        <p>{t.account.ordersEmptyHint}</p>
      </div>

      {orders.length === 0 ? (
        <div className="account-card">
          <div className="admin-empty">
            <Package size={26} aria-hidden="true" />
            <b>{t.account.noOrdersTitle}</b>
            <span>{t.account.noOrdersBody}</span>
            <Link href="/shop" className="button button-outline button-sm">
              {t.account.shopNow}
            </Link>
          </div>
        </div>
      ) : (
        <OrderList orders={orders} t={t} locale={locale} />
      )}
    </>
  );
}
