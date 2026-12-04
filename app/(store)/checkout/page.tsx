import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AlertTriangle, ShieldCheck } from "lucide-react";

import { CheckoutView } from "@/components/store/checkout-view";
import { getViewer } from "@/lib/auth/session";
import { hasDemoSession } from "@/lib/demo/session";
import { isSupabaseConfigured } from "@/lib/env";
import { getDictionary } from "@/lib/i18n/server";
import {
  getCheckoutReferenceData,
  getCustomerAddresses
} from "@/lib/storefront/queries";

export const metadata: Metadata = { title: "Finaliser la commande" };

export default async function CheckoutPage() {
  const { locale, t } = await getDictionary();
  const viewer = await getViewer();
  const demoMode = !isSupabaseConfigured && (await hasDemoSession());

  if (!demoMode && (!isSupabaseConfigured || !viewer.configured)) {
    return (
      <div className="store-container">
        <div className="catalog-state checkout-unavailable">
          <span className="empty-icon" aria-hidden="true">
            <AlertTriangle size={25} />
          </span>
          <h1>{t.shop.unavailableTitle}</h1>
          <p>{t.checkout.configuredUnavailable}</p>
          <Link href="/shop" className="button button-outline">
            {t.product.back}
          </Link>
        </div>
      </div>
    );
  }

  if (!demoMode && !viewer.user) {
    redirect("/login?next=%2Fcheckout");
  }

  if (!viewer.user) {
    redirect("/login?next=%2Fcheckout");
  }

  if (!viewer.databaseReady) {
    return (
      <div className="store-container">
        <div className="catalog-state checkout-unavailable">
          <span className="empty-icon" aria-hidden="true">
            <AlertTriangle size={25} />
          </span>
          <h1>{t.shop.unavailableTitle}</h1>
          <p>{t.errors.database}</p>
        </div>
      </div>
    );
  }

  const [reference, addresses] = await Promise.all([
    getCheckoutReferenceData(),
    demoMode || !viewer.user
      ? Promise.resolve([])
      : getCustomerAddresses(viewer.user.id)
  ]);

  if (reference.status !== "ok") {
    return (
      <div className="store-container">
        <div className="catalog-state checkout-unavailable">
          <span className="empty-icon" aria-hidden="true">
            <AlertTriangle size={25} />
          </span>
          <h1>{t.shop.unavailableTitle}</h1>
          <p>{reference.status === "unconfigured" ? t.shop.unavailableBody : t.errors.database}</p>
          <Link href="/cart" className="button button-outline">
            {t.common.back}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      {reference.data.zones.length === 0 ? (
        <div className="store-container" style={{ paddingTop: 18 }}>
          <div className="notice notice-warning">
            <AlertTriangle size={16} aria-hidden="true" />
            <div>
              <strong>{t.checkout.delivery}</strong>
              {t.checkout.noZones}
            </div>
          </div>
        </div>
      ) : null}
      <CheckoutView
        t={t}
        locale={locale}
        addresses={demoMode ? [] : addresses}
        wilayas={reference.data.wilayas}
        communes={reference.data.communes}
        zones={reference.data.zones}
        defaultName={viewer.profile?.full_name || ""}
        defaultPhone={viewer.profile?.phone || ""}
        demoMode={demoMode}
      />
      <div className="store-container" style={{ paddingBottom: 40 }}>
        <p className="small muted" style={{ textAlign: "center" }}>
          <ShieldCheck size={12} aria-hidden="true" /> {t.checkout.secureNote}
        </p>
      </div>
    </>
  );
}
