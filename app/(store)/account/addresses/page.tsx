import type { Metadata } from "next";
import Link from "next/link";

import { AddressManager } from "@/components/account/address-manager";
import { getViewer } from "@/lib/auth/session";
import { getDictionary } from "@/lib/i18n/server";
import { getCustomerAddresses, getWilayasAndCommunes } from "@/lib/storefront/queries";

export const metadata: Metadata = { title: "Mes adresses" };

export default async function AccountAddressesPage() {
  const { locale, t } = await getDictionary();
  const viewer = await getViewer();
  if (!viewer.user) return null;

  const [addresses, reference] = await Promise.all([
    getCustomerAddresses(viewer.user.id),
    getWilayasAndCommunes()
  ]);

  return (
    <>
      <div className="account-heading">
        <div className="eyebrow">
          <span aria-hidden="true" /> {t.account.eyebrow}
        </div>
        <h1>{t.account.addresses}</h1>
        <p>{t.account.addressesTitle}</p>
      </div>

      <div className="account-card">
        {reference.status === "ok" ? (
          <AddressManager
            addresses={addresses}
            wilayas={reference.data.wilayas}
            communes={reference.data.communes}
            t={t}
            locale={locale}
          />
        ) : (
          <div className="admin-empty">
            <b>{t.shop.unavailableTitle}</b>
            <span>{reference.status === "unconfigured" ? t.shop.unavailableBody : t.errors.database}</span>
            <Link href="/account" className="button button-outline button-sm">
              {t.common.back}
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
