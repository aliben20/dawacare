import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  MapPin,
  PackageSearch,
  Search,
  Truck
} from "lucide-react";

import { formatDzd, formatNumber } from "@/lib/format";
import { getDictionary } from "@/lib/i18n/server";
import { getStorefrontCopy } from "@/lib/i18n/storefront";
import { getDeliveryZones, getPublicSettings } from "@/lib/storefront/queries";

export const metadata: Metadata = {
  title: "Livraison en Algérie",
  description:
    "Frais et délais de livraison DAWACARE par wilaya, paiement à la livraison et confirmation par téléphone."
};

function asString(value: string | string[] | undefined) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, 80);
}

export default async function DeliveryPage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const query = asString(params.q);
  const { locale, t } = await getDictionary();
  const copy = getStorefrontCopy(locale);
  const [zonesResult, settingsResult] = await Promise.all([
    getDeliveryZones(),
    getPublicSettings()
  ]);
  const zones = zonesResult.status === "ok" ? zonesResult.data : [];
  const preview = settingsResult.status === "unconfigured";

  const term = query.toLowerCase();
  const filtered = term
    ? zones.filter((zone) =>
        [zone.wilaya_name_fr, zone.wilaya_name_ar, zone.wilaya_name_en, String(zone.wilaya_code)]
          .join(" ")
          .toLowerCase()
          .includes(term)
      )
    : zones;

  const fees = zones.map((zone) => zone.fee_dzd).filter(Number.isFinite);
  const minFee = fees.length ? Math.min(...fees) : null;
  const maxFee = fees.length ? Math.max(...fees) : null;
  const maxDays = zones.reduce(
    (max, zone) => Math.max(max, zone.estimated_days_max ?? 0),
    0
  );
  const freeThresholds = zones
    .map((zone) => zone.free_delivery_threshold_dzd)
    .filter((value): value is number => value !== null);
  const freeThreshold = freeThresholds.length ? Math.min(...freeThresholds) : null;
  const minOrders = zones
    .map((zone) => zone.min_order_dzd)
    .filter((value): value is number => value !== null);
  const minOrder = minOrders.length ? Math.min(...minOrders) : null;

  function name(zone: (typeof zones)[number]) {
    return locale === "ar"
      ? zone.wilaya_name_ar
      : locale === "en"
        ? zone.wilaya_name_en
        : zone.wilaya_name_fr;
  }

  return (
    <div className="delivery-page">
      <div className="page-intro">
        <div className="eyebrow">
          <span aria-hidden="true" /> {t.home.deliveryEyebrow}
        </div>
        <h1>{copy.pages.deliveryTitle}</h1>
        <p>{copy.pages.deliveryBody}</p>
      </div>

      <div className="store-container">
        <div className="delivery-facts">
          <div>
            <MapPin size={20} aria-hidden="true" />
            <b>{formatNumber(zones.length, locale)}</b>
            <span>{copy.home.deliveryStatWilayas}</span>
          </div>
          <div>
            <Truck size={20} aria-hidden="true" />
            <b>{minFee !== null ? formatDzd(minFee, locale) : "—"}</b>
            <span>{copy.home.deliveryStatFee}</span>
          </div>
          <div>
            <PackageSearch size={20} aria-hidden="true" />
            <b>{maxDays > 0 ? `1–${maxDays}` : "—"}</b>
            <span>
              {copy.home.deliveryStatTime} · {copy.common.days}
            </span>
          </div>
          <div>
            <CheckCircle2 size={20} aria-hidden="true" />
            <b>{copy.home.deliveryStatPayment}</b>
            <span>{copy.home.heroPoint2}</span>
          </div>
        </div>

        <div className="delivery-page-grid">
          <section className="delivery-page-main" aria-labelledby="delivery-table-title">
            <div className="delivery-table-head">
              <div>
                <h2 id="delivery-table-title">{copy.pages.deliveryTableTitle}</h2>
                <p>{copy.pages.deliveryCoverage}</p>
              </div>
              <form action="/delivery" method="get" className="delivery-search" role="search">
                <Search size={16} aria-hidden="true" />
                <label className="sr-only" htmlFor="delivery-search-input">
                  {copy.pages.deliverySearch}
                </label>
                <input
                  id="delivery-search-input"
                  type="search"
                  name="q"
                  defaultValue={query}
                  placeholder={copy.pages.deliverySearch}
                  maxLength={80}
                />
                <button type="submit" className="sr-only">
                  {t.common.search}
                </button>
              </form>
            </div>

            {filtered.length === 0 ? (
              <div className="catalog-state compact">
                <span className="empty-icon" aria-hidden="true">
                  <PackageSearch size={22} />
                </span>
                <h2>{copy.pages.deliveryNoResults}</h2>
                <Link href="/delivery" className="text-link">
                  {copy.pages.deliveryAll}
                </Link>
              </div>
            ) : (
              <div className="delivery-table" role="table" aria-label={copy.pages.deliveryTableTitle}>
                <div className="delivery-table-row head" role="row">
                  <span role="columnheader">{t.home.deliveryZoneColZone}</span>
                  <span role="columnheader">{t.home.deliveryZoneColFee}</span>
                  <span role="columnheader">{t.home.deliveryZoneColTime}</span>
                  <span role="columnheader">{copy.pages.deliveryFree}</span>
                </div>
                {filtered.map((zone) => (
                  <div className="delivery-table-row" role="row" key={zone.id}>
                    <span role="cell" className="delivery-wilaya">
                      <i>{String(zone.wilaya_code).padStart(2, "0")}</i>
                      {name(zone)}
                    </span>
                    <span role="cell" className="mono">
                      {formatDzd(zone.fee_dzd, locale)}
                    </span>
                    <span role="cell">
                      {zone.estimated_days_min ?? 0}–{zone.estimated_days_max ?? "?"}{" "}
                      {copy.common.days}
                    </span>
                    <span role="cell">
                      {zone.free_delivery_threshold_dzd !== null
                        ? formatDzd(zone.free_delivery_threshold_dzd, locale)
                        : "—"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          <aside className="delivery-page-aside">
            <div className="delivery-aside-card">
              <h3>{copy.pages.deliveryNote}</h3>
              <ul>
                {minOrder !== null ? (
                  <li>
                    <span>{copy.pages.deliveryMin}</span>
                    <b>{formatDzd(minOrder, locale)}</b>
                  </li>
                ) : null}
                {freeThreshold !== null ? (
                  <li>
                    <span>{copy.pages.deliveryFree}</span>
                    <b>{formatDzd(freeThreshold, locale)}</b>
                  </li>
                ) : null}
                <li>
                  <span>{copy.common.from}</span>
                  <b>{minFee !== null ? formatDzd(minFee, locale) : "—"}</b>
                </li>
                {maxFee !== null && maxFee !== minFee ? (
                  <li>
                    <span>{copy.shop.maxPrice}</span>
                    <b>{formatDzd(maxFee, locale)}</b>
                  </li>
                ) : null}
              </ul>
              <p className="delivery-note">{copy.pages.deliveryPreviewNote}</p>
              {preview ? <span className="demo-badge">{t.demo.badge}</span> : null}
            </div>

            <div className="delivery-aside-card dark">
              <h3>{copy.home.stepsTitle}</h3>
              <ol>
                <li>
                  <b>{copy.home.step1Title}</b>
                  <span>{copy.home.step1Body}</span>
                </li>
                <li>
                  <b>{copy.home.step2Title}</b>
                  <span>{copy.home.step2Body}</span>
                </li>
                <li>
                  <b>{copy.home.step3Title}</b>
                  <span>{copy.home.step3Body}</span>
                </li>
                <li>
                  <b>{copy.home.step4Title}</b>
                  <span>{copy.home.step4Body}</span>
                </li>
              </ol>
              <Link href="/shop" className="button button-light">
                {copy.home.heroCta} <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
