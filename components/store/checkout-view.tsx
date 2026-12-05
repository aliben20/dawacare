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

type FieldKey = "recipientName" | "phone" | "addressLine" | "communeId";
type FieldErrors = Partial<Record<FieldKey, string>>;

/** Algerian mobile: 05 / 06 / 07 followed by 8 digits; spaces, dots and dashes allowed. */
const DZ_MOBILE = /^0[5-7](?:[ .-]?\d){8}$/;
/** Algerian landline: 0 + 2-digit area code + 6 digits. */
const DZ_LANDLINE = /^0[1-4]\d(?:[ .-]?\d){6}$/;

function isAlgerianPhone(value: string) {
  const trimmed = value.trim().replace(/^\+213[ .-]?/, "0").replace(/^00213[ .-]?/, "0");
  return DZ_MOBILE.test(trimmed) || DZ_LANDLINE.test(trimmed);
}

const fieldCopy: Record<
  Locale,
  { phoneHint: string; phone: string; name: string; address: string; commune: string }
> = {
  fr: {
    phoneHint: "Numéro algérien, ex. 05 55 00 00 00",
    phone: "Entrez un numéro algérien valide, ex. 0555 00 00 00.",
    name: "Le nom du destinataire est requis.",
    address: "L’adresse est requise (5 caractères minimum).",
    commune: "Choisissez une commune pour connaître les frais exacts."
  },
  ar: {
    phoneHint: "رقم جزائري، مثل: 05 55 00 00 00",
    phone: "أدخل رقمًا جزائريًا صحيحًا، مثل: 0555 00 00 00.",
    name: "اسم المستلم مطلوب.",
    address: "العنوان مطلوب (5 أحرف كحد أدنى).",
    commune: "اختر البلدية لمعرفة رسوم التوصيل الدقيقة."
  },
  en: {
    phoneHint: "Algerian number, e.g. 05 55 00 00 00",
    phone: "Enter a valid Algerian number, e.g. 0555 00 00 00.",
    name: "Recipient name is required.",
    address: "Address is required (at least 5 characters).",
    commune: "Select a commune to confirm the delivery fee."
  }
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
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [pending, startTransition] = useTransition();
  const idempotency = useRef<string>("");
  const copy = fieldCopy[locale];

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

  function clearFieldError(key: FieldKey) {
    setFieldErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function validateNewAddress(): boolean {
    const errors: FieldErrors = {};
    if (!newAddress.recipientName.trim()) errors.recipientName = copy.name;
    if (!isAlgerianPhone(newAddress.phone)) errors.phone = copy.phone;
    if (newAddress.addressLine.trim().length < 5) errors.addressLine = copy.address;
    if (!demoMode && !newAddress.communeId) errors.communeId = copy.commune;
    setFieldErrors(errors);

    const firstInvalid = (Object.keys(errors) as FieldKey[])[0];
    if (firstInvalid) {
      const idMap: Record<FieldKey, string> = {
        recipientName: "co-recipient",
        phone: "co-phone",
        addressLine: "co-address",
        communeId: "co-commune"
      };
      document.getElementById(idMap[firstInvalid])?.focus();
      return false;
    }
    return true;
  }

  function submit() {
    setError("");
    if (selected === "new") {
      if (!validateNewAddress()) {
        setError(t.errors.invalid_input);
        return;
      }
    } else if (!selectedAddress) {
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
          // Storage unavailable: the confirmation page will simply show its empty state.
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
                <div className="field">
                  <label htmlFor="co-label">{t.checkout.label}</label>
                  <input
                    id="co-label"
                    value={newAddress.label}
                    maxLength={50}
                    onChange={(event) =>
                      setNewAddress((value) => ({ ...value, label: event.target.value }))
                    }
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="co-recipient">{t.checkout.recipient}</label>
                  <input
                    id="co-recipient"
                    value={newAddress.recipientName}
                    maxLength={120}
                    autoComplete="name"
                    aria-invalid={fieldErrors.recipientName ? true : undefined}
                    aria-describedby={fieldErrors.recipientName ? "co-recipient-error" : undefined}
                    onChange={(event) => {
                      setNewAddress((value) => ({ ...value, recipientName: event.target.value }));
                      clearFieldError("recipientName");
                    }}
                    required
                  />
                  {fieldErrors.recipientName ? (
                    <span id="co-recipient-error" className="field-error" role="alert">
                      {fieldErrors.recipientName}
                    </span>
                  ) : null}
                </div>
                <div className="field">
                  <label htmlFor="co-phone">{t.checkout.phone}</label>
                  <input
                    id="co-phone"
                    type="tel"
                    dir="ltr"
                    inputMode="tel"
                    value={newAddress.phone}
                    maxLength={24}
                    autoComplete="tel"
                    placeholder="05 XX XX XX XX"
                    aria-invalid={fieldErrors.phone ? true : undefined}
                    aria-describedby={fieldErrors.phone ? "co-phone-hint co-phone-error" : "co-phone-hint"}
                    onChange={(event) => {
                      setNewAddress((value) => ({ ...value, phone: event.target.value }));
                      clearFieldError("phone");
                    }}
                    required
                  />
                  <small id="co-phone-hint" className="field-hint">
                    {copy.phoneHint}
                  </small>
                  {fieldErrors.phone ? (
                    <span id="co-phone-error" className="field-error" role="alert">
                      {fieldErrors.phone}
                    </span>
                  ) : null}
                </div>
                <div className="field">
                  <label htmlFor="co-wilaya">{t.checkout.wilaya}</label>
                  <select
                    id="co-wilaya"
                    value={newAddress.wilayaCode}
                    onChange={(event) => {
                      setNewAddress((value) => ({
                        ...value,
                        wilayaCode: Number(event.target.value),
                        communeId: 0
                      }));
                      clearFieldError("communeId");
                    }}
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
                {demoMode ? (
                  <div className="field">
                    <label htmlFor="co-commune">{t.checkout.commune}</label>
                    <input
                      id="co-commune"
                      value={newAddress.landmark}
                      maxLength={200}
                      placeholder={t.checkout.commune}
                      onChange={(event) =>
                        setNewAddress((value) => ({ ...value, landmark: event.target.value }))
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
                      aria-invalid={fieldErrors.communeId ? true : undefined}
                      aria-describedby={fieldErrors.communeId ? "co-commune-error" : undefined}
                      onChange={(event) => {
                        setNewAddress((value) => ({
                          ...value,
                          communeId: Number(event.target.value)
                        }));
                        clearFieldError("communeId");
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
                    {fieldErrors.communeId ? (
                      <span id="co-commune-error" className="field-error" role="alert">
                        {fieldErrors.communeId}
                      </span>
                    ) : null}
                    {filteredCommunes.length === 0 ? (
                      <small className="field-hint">{t.checkout.deliveryUnavailable}</small>
                    ) : null}
                  </div>
                )}
                <div className="field span-2">
                  <label htmlFor="co-address">{t.checkout.addressLine}</label>
                  <input
                    id="co-address"
                    value={newAddress.addressLine}
                    maxLength={300}
                    autoComplete="street-address"
                    aria-invalid={fieldErrors.addressLine ? true : undefined}
                    aria-describedby={fieldErrors.addressLine ? "co-address-error" : undefined}
                    onChange={(event) => {
                      setNewAddress((value) => ({ ...value, addressLine: event.target.value }));
                      clearFieldError("addressLine");
                    }}
                    required
                  />
                  {fieldErrors.addressLine ? (
                    <span id="co-address-error" className="field-error" role="alert">
                      {fieldErrors.addressLine}
                    </span>
                  ) : null}
                </div>
                <div className="field span-2">
                  <label htmlFor="co-landmark">
                    {t.checkout.landmark} <small>({t.common.optional})</small>
                  </label>
                  <input
                    id="co-landmark"
                    value={newAddress.landmark}
                    maxLength={200}
                    onChange={(event) =>
                      setNewAddress((value) => ({ ...value, landmark: event.target.value }))
                    }
                  />
                </div>
                {!demoMode ? (
                  <label className="checkbox-row span-2">
                    <input
                      type="checkbox"
                      checked={newAddress.isDefault}
                      onChange={(event) =>
                        setNewAddress((value) => ({ ...value, isDefault: event.target.checked }))
                      }
                    />
                    {t.checkout.saveAddress}
                  </label>
                ) : null}
              </div>
            ) : null}
          </section>

          <section className="checkout-card" aria-labelledby="checkout-delivery-title">
            <h2 id="checkout-delivery-title">
              <span className="step-number">2</span> {t.checkout.delivery}
            </h2>
            {zone ? (
              <>
                <div className="summary-row">
                  <span>{t.checkout.fee}</span>
                  <span>{fee === 0 ? t.checkout.free : formatDzd(fee, locale)}</span>
                </div>
                {zone.estimated_days_min !== null || zone.estimated_days_max !== null ? (
                  <div className="summary-row">
                    <span>{t.checkout.estimated}</span>
                    <span>
                      {zone.estimated_days_min ?? 0}–{zone.estimated_days_max ?? "?"}{" "}
                      {t.checkout.days}
                    </span>
                  </div>
                ) : null}
                {zone.min_order_dzd ? (
                  <div className="summary-row">
                    <span>{t.checkout.minOrder}</span>
                    <span>{formatDzd(zone.min_order_dzd, locale)}</span>
                  </div>
                ) : null}
                {belowMinimum ? (
                  <div className="notice notice-warning" role="status">
                    <AlertTriangle size={16} aria-hidden="true" />
                    <div>{t.errors.delivery_min_order}</div>
                  </div>
                ) : null}
              </>
            ) : selectedCommune ? (
              <div className="notice notice-warning" role="status">
                <AlertTriangle size={16} aria-hidden="true" />
                <div>{t.checkout.deliveryUnavailable}</div>
              </div>
            ) : (
              <p className="small muted">{t.checkout.communeFirst}</p>
            )}
          </section>

          <section className="checkout-card" aria-labelledby="checkout-note-title">
            <h2 id="checkout-note-title">
              <span className="step-number">3</span> {t.checkout.note}
            </h2>
            <div className="field">
              <label htmlFor="co-note">
                {t.checkout.note} <small>({t.common.optional})</small>
              </label>
              <textarea
                id="co-note"
                value={note}
                maxLength={1000}
                onChange={(event) => setNote(event.target.value)}
              />
            </div>
            <div className="field" style={{ marginTop: 12 }}>
              <label htmlFor="co-promo">
                {t.checkout.promo} <small>({t.common.optional})</small>
              </label>
              <input
                id="co-promo"
                value={promoCode}
                maxLength={40}
                autoComplete="off"
                autoCapitalize="characters"
                placeholder={t.checkout.promoPlaceholder}
                onChange={(event) => setPromoCode(event.target.value.toUpperCase())}
              />
            </div>
          </section>

          <section className="checkout-card" aria-labelledby="checkout-payment-title">
            <h2 id="checkout-payment-title">
              <span className="step-number">4</span> {t.checkout.payment}
            </h2>
            <p className="small" style={{ margin: 0, color: "#58635b" }}>
              {t.checkout.cod}
            </p>
            <p className="checkout-terms">{t.checkout.paymentNote}</p>
          </section>

          {error ? (
            <div className="notice notice-error" role="alert">
              <AlertTriangle size={16} aria-hidden="true" />
              <div>{error}</div>
            </div>
          ) : null}
        </form>

        <aside className="checkout-summary">
          <div className="checkout-card">
            <h2>{t.checkout.summary}</h2>
            <div className="checkout-items">
              {items.map((item) => (
                <div className="checkout-item" key={item.productId}>
                  <span>
                    <span>{item.name}</span>
                    <small> × {item.quantity}</small>
                  </span>
                  <span className="mono">{formatDzd(item.price * item.quantity, locale)}</span>
                </div>
              ))}
            </div>
            <div className="summary-row">
              <span>{t.checkout.subtotal}</span>
              <span className="mono">{formatDzd(subtotal, locale)}</span>
            </div>
            <div className="summary-row">
              <span>{t.checkout.fee}</span>
              <span className="mono">
                {zone ? (fee === 0 ? t.checkout.free : formatDzd(fee, locale)) : "—"}
              </span>
            </div>
            {promoCode ? (
              <div className="summary-row">
                <span>{t.checkout.discount}</span>
                <span className="small muted">{t.cart.priceNote}</span>
              </div>
            ) : null}
            <div className="summary-row total">
              <span>{t.checkout.total}</span>
              <strong>{formatDzd(previewTotal, locale)}</strong>
            </div>
            <p className="checkout-terms">{t.checkout.terms}</p>
            <button
              type="button"
              className="button button-dark"
              onClick={submit}
              disabled={pending || belowMinimum || !zone}
              aria-busy={pending}
            >
              {pending ? (
                <Loader2 size={16} className="spin" aria-hidden="true" />
              ) : (
                <CheckCircle2 size={16} aria-hidden="true" />
              )}
              {pending ? t.checkout.processing : t.checkout.placeOrder}
            </button>
            <p className="checkout-terms">
              <ShieldCheck size={12} aria-hidden="true" /> {t.checkout.secureNote}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
