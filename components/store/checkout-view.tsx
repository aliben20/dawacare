"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import { useMemo, useRef, useState, useTransition } from "react";

import { useCart } from "@/components/cart/cart-provider";
import { placeOrderAction } from "@/lib/actions/checkout";
import { formatDzd } from "@/lib/format";
import type { Dictionary } from "@/lib/i18n/dictionary";
import type {
  Commune,
  DeliveryAddress,
  DeliveryZone,
  Locale,
  Wilaya
} from "@/lib/types";

interface Props {
  t: Dictionary;
  locale: Locale;
  addresses: DeliveryAddress[];
  wilayas: Wilaya[];
  communes: Commune[];
  zones: DeliveryZone[];
  defaultName: string;
  defaultPhone: string;
  demoMode?: boolean;
}

/** Algerian phone: starts with 05 / 06 / 07, 10 digits, spaces optional. */
const DZ_PHONE = /^0[5-7][0-9 ]{7,9}[0-9]$/;

const phoneCopy: Record<Locale, { hint: string; error: string }> = {
  fr: {
    hint: "Numéro algérien, ex. 05 55 00 00 00",
    error: "Entrez un numéro algérien valide, ex. 0555 00 00 00."
  },
  ar: {
    hint: "رقم جزائري، مثل: 05 55 00 00 00",
    error: "أدخل رقمًا جزائريًا صحيحًا، مثل: 0555 00 00 00."
  },
  en: {
    hint: "Algerian number, e.g. 05 55 00 00 00",
    error: "Enter a valid Algerian number, e.g. 0555 00 00 00."
  }
};

const nameCopy: Record<Locale, { error: string }> = {
  fr: { error: "Nom du destinataire requis." },
  ar: { error: "اسم المستلم مطلوب." },
  en: { error: "Recipient name is required." }
};

const addressCopy: Record<Locale, { error: string }> = {
  fr: { error: "Adresse requise (5 caractères minimum)." },
  ar: { error: "العنوان مطلوب (5 أحرف كحد أدنى)." },
  en: { error: "Address is required (at least 5 characters)." }
};

const communeCopy: Record<Locale, { error: string }> = {
  fr: { error: "Choisissez une commune pour connaître les frais exacts." },
  ar: { error: "اختر البلدية لمعرفة رسوم التوصيل الدقيقة." },
  en: { error: "Select a commune to confirm the delivery fee." }
};

export function CheckoutView({
  t,
  locale,
  addresses,
  wilayas,
  communes,
  zones,
  defaultName,
  defaultPhone,
  demoMode = false
}: Props) {
  const router = useRouter();
  const { items, subtotal, hydrated, clearCart } = useCart();
  const [selected, setSelected] = useState<string>(
    addresses.find((address) => address.is_default)?.id ?? addresses[0]?.id ?? "new"
  );
  const [promoCode, setPromoCode] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();
  const idempotency = useRef<string>("");

  const [newAddress, setNewAddress] = useState({
    label: "Domicile",
    recipientName: defaultName,
    phone: defaultPhone,
    wilayaCode: 16,
    communeId: 0,
    addressLine: "",
    landmark: "",
    isDefault: addresses.length === 0
  });

  const selectedAddress =
    selected === "new" ? null : addresses.find((address) => address.id === selected) ?? null;

  const selectedWilaya = selectedAddress ? selectedAddress.wilaya_code : newAddress.wilayaCode;
  const selectedCommune = selectedAddress ? selectedAddress.commune_id : newAddress.communeId;

  const filteredCommunes = useMemo(
    () => communes.filter((commune) => commune.wilaya_code === selectedWilaya),
    [communes, selectedWilaya]
  );

  const zone = useMemo(() => {
    if (demoMode) {
      return zones.find((entry) => entry.wilaya_code === selectedWilaya) ?? null;
    }
    if (!selectedCommune) return null;
    return (
      zones
        .filter(
          (entry) =>
            entry.wilaya_code === selectedWilaya &&
            (entry.covers_all_communes || entry.commune_ids.includes(selectedCommune))
        )
        .sort((a, b) => a.fee_dzd - b.fee_dzd)[0] ?? null
    );
  }, [demoMode, zones, selectedWilaya, selectedCommune]);

  const belowMinimum = Boolean(zone?.min_order_dzd && subtotal < zone.min_order_dzd);
  const fee =
    zone && !(zone.free_delivery_threshold_dzd !== null && subtotal >= zone.free_delivery_threshold_dzd)
      ? zone.fee_dzd
      : 0;
  const previewTotal = subtotal + fee;

  if (!hydrated) {
    return (
      <div className="store-container">
        <div className="catalog-state" role="status">
          <p>{t.common.loading}</p>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="store-container">
        <div className="empty-page">
          <h1>{t.cart.emptyTitle}</h1>
          <p>{t.cart.emptyBody}</p>
          <Link href="/shop" className="button button-dark">
            {t.cart.browse}
          </Link>
        </div>
      </div>
    );
  }

  function validateNewAddress(): boolean {
    const errors: Record<string, string> = {};
    const phone = newAddress.phone.replace(/\s/g, "");
    if (!newAddress.recipientName.trim()) {
      errors["recipientName"] = nameCopy[locale].error;
    }
    if (!DZ_PHONE.test(newAddress.phone.trim())) {
      errors["phone"] = phoneCopy[locale].error;
    }
    if (newAddress.addressLine.trim().length < 5) {
      errors["addressLine"] = addressCopy[locale].error;
    }
    if (!demoMode && !newAddress.communeId) {
      errors["communeId"] = communeCopy[locale].error;
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  function submit() {
    setError("");
    if (selected === "new" && !validateNewAddress()) {
      return;
    }
    if (selected !== "new" && !selectedAddress) {
      setError(t.checkout.missingAddress);
      return;
    }

    if (!idempotency.current) {
      idempotency.current =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
    }

    startTransition(async () => {
      const result = await placeOrderAction({
        items: items.map((item) => ({
          product_id: item.productId,
          quantity: item.quantity
        })),
        addressId: selected === "new" ? undefined : selected,
        newAddress:
          selected === "new"
            ? {
                label: newAddress.label,
                recipientName: newAddress.recipientName,
                phone: newAddress.phone,
                wilayaCode: newAddress.wilayaCode,
                communeId: newAddress.communeId,
                addressLine: newAddress.addressLine,
                landmark: newAddress.landmark || undefined,
                isDefault: newAddress.isDefault
              }
            : undefined,
        promoCode: promoCode || undefined,
        customerNote: note || undefined,
        idempotencyKey: idempotency.current
      });

      if (!result.ok) {
        setError(result.message);
        return;
      }

      if (result.snapshot) {
        try {
          window.localStorage.setItem(
            `dawacare_demo_order_${result.orderId}`,
            JSON.stringify(result.snapshot)
          );
        } catch {
          // Storage unavailable — confirmation page shows its empty state.
        }
      }

      clearCart();
      router.push(`/account/orders/${result.orderId}?placed=1`);
      router.refresh();
    });
  }

  return (
    <div className="store-container">
      <div className="page-intro" style={{ paddingBottom: 0 }}>
        <div className="eyebrow">
          <span aria-hidden="true" /> {t.checkout.eyebrow}
        </div>
        <h1>{t.checkout.title}</h1>
        <p>{t.checkout.subtitle}</p>
      </div>

      <div className="checkout-shell">
        <form
          className="checkout-main"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
        >
          {/* ── Step 1: delivery address ── */}
          <section className="checkout-card" aria-labelledby="checkout-address-title">
            <h2 id="checkout-address-title">
              <span className="step-number">1</span> {t.checkout.deliveryAddress}
            </h2>

            {addresses.map((address) => (
              <label className="address-option" key={address.id}>
                <input
                  type="radio"
                  name="delivery-address"
                  value={address.id}
                  checked={selected === address.id}
                  onChange={() => setSelected(address.id)}
                />
                <span>
                  <b>
                    {address.label} · {address.recipient_name}
                    {address.is_default ? ` · ${t.account.defaultAddress}` : ""}
                  </b>
                  <span dir="ltr">{address.phone}</span>
                  <span>
                    {address.address_line}, {address.commune_id} · {address.wilaya_code}
                    {address.landmark ? ` · ${address.landmark}` : ""}
                  </span>
                </span>
              </label>
            ))}

            <label className="address-option">
              <input
                type="radio"
                name="delivery-address"
                value="new"
                checked={selected === "new"}
                onChange={() => setSelected("new")}
              />
              <span>
                <b>{t.checkout.newAddress}</b>
                <span>{addresses.length === 0 ? t.checkout.addInAccount : ""}</span>
              </span>
            </label>

            {selected === "new" ? (
              <div className="form-grid" style={{ marginTop: 14 }}>
                {/* Label */}
                <div className="field">
                  <label htmlFor="co-label">{t.checkout.label}</label>
                  <input
                    id="co-label"
                    value={newAddress.label}
                    maxLength={50}
                    onChange={(event) =>
                      setNewAddress((prev) => ({ ...prev, label: event.target.value }))
                    }
                    required
                  />
                </div>

                {/* Recipient */}
                <div className="field">
                  <label htmlFor="co-recipient">{t.checkout.recipient}</label>
                  <input
                    id="co-recipient"
                    value={newAddress.recipientName}
                    maxLength={120}
                    autoComplete="name"
                    aria-invalid={Boolean(fieldErrors["recipientName"])}
                    aria-describedby={fieldErrors["recipientName"] ? "co-recipient-error" : undefined}
                    onChange={(event) => {
                      setNewAddress((prev) => ({ ...prev, recipientName: event.target.value }));
                      if (fieldErrors["recipientName"]) setFieldErrors((prev) => ({ ...prev, recipientName: "" }));
                    }}
                    required
                  />
                  {fieldErrors["recipientName"] ? (
                    <span id="co-recipient-error" className="field-error" role="alert">{fieldErrors["recipientName"]}</span>
                  ) : null}
                </div>

                {/* Phone */}
                <div className="field">
                  <label htmlFor="co-phone">{t.checkout.phone}</label>
                  <input
                    id="co-phone"
                    type="tel"
                    dir="ltr"
                    value={newAddress.phone}
                    maxLength={24}
                    autoComplete="tel"
                    placeholder="05 XX XX XX XX"
                    aria-invalid={Boolean(fieldErrors["phone"])}
                    aria-describedby="co-phone-hint co-phone-error"
                    onChange={(event) => {
                      setNewAddress((prev) => ({ ...prev, phone: event.target.value }));
                      if (fieldErrors["phone"]) setFieldErrors((prev) => ({ ...prev, phone: "" }));
                    }}
                    required
                  />
                  <span id="co-phone-hint" className="field-hint">{phoneCopy[locale].hint}</span>
                  {fieldErrors["phone"] ? (
                    <span id="co-phone-error" className="field-error" role="alert">{fieldErrors["phone"]}</span>
                  ) : null}
                </div>

                {/* Wilaya */}
                <div className="field">
                  <label htmlFor="co-wilaya">{t.checkout.wilaya}</label>
                  <select
                    id="co-wilaya"
                    value={newAddress.wilayaCode}
                    onChange={(event) =>
                      setNewAddress((prev) => ({
                        ...prev,
                        wilayaCode: Number(event.target.value),
                        communeId: 0
                      }))
                    }
                  >
                    {wilayas.map((wilaya) => (
                      <option key={wilaya.code} value={wilaya.code}>
                        {wilaya.code} —{" "}
                        {locale === "ar"
                          ? wilaya.name_ar
                          : locale === "en"
                            ? wilaya.name_en
                            : wilaya.name_fr}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Commune */}
                {demoMode ? (
                  <div className="field">
                    <label htmlFor="co-commune">{t.checkout.commune}</label>
                    <input
                      id="co-commune"
                      value={newAddress.landmark}
                      maxLength={200}
                      placeholder={t.checkout.commune}
                      onChange={(event) =>
                        setNewAddress((prev) => ({ ...prev, landmark: event.target.value }))
                      }
                    />
                    <small className="field-hint">{t.checkout.communePreview}</small>
                  </div>
                ) : (
                  <div className="field">
                    <label htmlFor="co-commune">{t.checkout.commune}</label>
                    <select
                      id="co-commune"
                      value={newAddress.communeId || ""}
                      aria-invalid={Boolean(fieldErrors["communeId"])}
                      aria-describedby={fieldErrors["communeId"] ? "co-commune-error" : undefined}
                      onChange={(event) => {
                        setNewAddress((prev) => ({ ...prev, communeId: Number(event.target.value) }));
                        if (fieldErrors["communeId"]) setFieldErrors((prev) => ({ ...prev, communeId: "" }));
                      }}
                      required
                    >
                      <option value="">{t.checkout.communeFirst}</option>
                      {filteredCommunes.map((commune) => (
                        <option key={commune.id} value={commune.id}>
                          {locale === "ar"
                            ? commune.name_ar
                            : locale === "en"
                              ? commune.name_en
                              : commune.name_fr}
                        </option>
                      ))}
                    </select>
                    {fieldErrors["communeId"] ? (
                      <span id="co-commune-error" className="field-error" role="alert">{fieldErrors["communeId"]}</span>
                    ) : null}
                  </div>
                )}

                {/* Address line */}
                <div className="field span-2">
                  <label htmlFor="co-address">{t.checkout.addressLine}</label>
                  <input
                    id="co-address"
                    value={newAddress.addressLine}
                    maxLength={300}
                    autoComplete="street-address"
                    aria-invalid={Boolean(fieldErrors["addressLine"])}
                    aria-describedby={fieldErrors["addressLine"] ? "co-address-error" : undefined}
                    onChange={(event) => {
                      setNewAddress((prev) => ({ ...prev, addressLine: event.target.value }));
                      if (fieldErrors["addressLine"]) setFieldErrors((prev) => ({ ...prev, addressLine: "" }));
                    }}
                    required
                  />
                  {fieldErrors["addressLine"] ? (
                    <span id="co-address-error" className="field-error" role="alert">{fieldErrors["addressLine"]}</span>
                  ) : null}
                </div>

                {/* Landmark */}
                <div className="field span-2">
                  <label htmlFor="co-landmark">
                    {t.checkout.landmark}{" "}
                    <span className="label-optional">({t.common.optional})</span>
                  </label>
                  <input
                    id="co-landmark"
                    value={newAddress.landmark}
                    maxLength={200}
                    onChange={(event) =>
                      setNewAddress((prev) => ({ ...prev, landmark: event.target.value }))
                    }
                  />
                </div>

                {/* Save as default */}
                {addresses.length > 0 ? (
                  <label className="checkbox-row span-2">
                    <input
                      type="checkbox"
                      checked={newAddress.isDefault}
                      onChange={(event) =>
                        setNewAddress((prev) => ({ ...prev, isDefault: event.target.checked }))
                      }
                    />
                    {t.checkout.saveAsDefault}
                  </label>
                ) : null}
              </div>
            ) : null}
          </section>

          {/* ── Step 2: order note and promo ── */}
          <section className="checkout-card" aria-labelledby="checkout-note-title">
            <h2 id="checkout-note-title">
              <span className="step-number">2</span> {t.checkout.noteLabel}
            </h2>
            <div className="form-grid">
              <div className="field span-2">
                <label htmlFor="co-note">
                  {t.checkout.noteLabel}{" "}
                  <span className="label-optional">({t.common.optional})</span>
                </label>
                <textarea
                  id="co-note"
                  value={note}
                  rows={3}
                  maxLength={500}
                  onChange={(event) => setNote(event.target.value)}
                />
              </div>
              <div className="field span-2">
                <label htmlFor="co-promo">
                  {t.checkout.promoLabel}{" "}
                  <span className="label-optional">({t.common.optional})</span>
                </label>
                <input
                  id="co-promo"
                  value={promoCode}
                  maxLength={40}
                  autoComplete="off"
                  onChange={(event) => setPromoCode(event.target.value.toUpperCase())}
                />
              </div>
            </div>
          </section>

          {/* ── Global error ── */}
          {error ? (
            <div className="checkout-error" role="alert" aria-live="assertive">
              <AlertTriangle size={16} aria-hidden="true" />
              {error}
            </div>
          ) : null}

          {/* ── Submit ── */}
          <button
            type="submit"
            className="button button-dark checkout-submit"
            disabled={pending || belowMinimum}
            aria-busy={pending}
            aria-disabled={belowMinimum}
          >
            {pending ? (
              <Loader2 size={16} className="spin" aria-hidden="true" />
            ) : (
              <CheckCircle2 size={16} aria-hidden="true" />
            )}
            {pending ? t.common.saving : t.checkout.placeOrder}
          </button>

          {belowMinimum && zone?.min_order_dzd ? (
            <p className="field-hint" role="status">
              {t.checkout.belowMinimum} {formatDzd(zone.min_order_dzd, locale)}
            </p>
          ) : null}
        </form>

        {/* ── Summary ── */}
        <aside className="checkout-summary" aria-labelledby="checkout-summary-title">
          <section className="checkout-card" aria-labelledby="checkout-summary-title">
            <h2 id="checkout-summary-title">
              <span className="step-number">3</span> {t.checkout.summary}
            </h2>
            <ul className="checkout-items">
              {items.map((item) => (
                <li key={item.productId} className="checkout-item">
                  <span className="checkout-item-name">
                    {item.name} <span className="cart-price-breakdown">× {item.quantity}</span>
                  </span>
                  <span className="mono">{formatDzd(item.price * item.quantity, locale)}</span>
                </li>
              ))}
            </ul>
            <div className="summary-row">
              <span>{t.cart.subtotal}</span>
              <span className="mono">{formatDzd(subtotal, locale)}</span>
            </div>
            <div className="summary-row">
              <span>{t.checkout.delivery}</span>
              <span className="mono">
                {zone ? (fee === 0 ? (
                  <span style={{ color: "var(--dc-success)" }}>
                    {typeof zone.free_delivery_threshold_dzd === "number" ? "✓ " : ""}
                    {locale === "ar" ? "مجاني" : locale === "en" ? "Free" : "Offert"}
                  </span>
                ) : (
                  formatDzd(fee, locale)
                )) : "—"}
              </span>
            </div>
            {zone?.min_order_dzd ? (
              <div className="summary-row muted">
                <span>{t.checkout.minOrder}</span>
                <span className="mono">{formatDzd(zone.min_order_dzd, locale)}</span>
              </div>
            ) : null}
            <div className="summary-row total">
              <span>{t.common.total}</span>
              <strong>{formatDzd(previewTotal, locale)}</strong>
            </div>
            <p className="cart-note">{t.cart.priceNote}</p>
            <div className="checkout-trust">
              <ShieldCheck size={15} aria-hidden="true" />
              {t.checkout.secureOrder}
            </div>
            {demoMode ? (
              <span className="demo-badge" style={{ marginTop: 10 }}>{t.demo.badge}</span>
            ) : null}
          </section>
        </aside>
      </div>
    </div>
  );
}
