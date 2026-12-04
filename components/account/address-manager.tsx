"use client";

import { useActionState, useMemo, useState, useTransition } from "react";
import { MapPin, Plus } from "lucide-react";
import { useRouter } from "next/navigation";

import {
  deleteAddressAction,
  saveAddressAction,
  setDefaultAddressAction
} from "@/lib/actions/addresses";
import { idleState } from "@/lib/actions/types";
import type { Dictionary } from "@/lib/i18n/dictionary";
import type { Commune, DeliveryAddress, Locale, Wilaya } from "@/lib/types";

export function AddressManager({
  addresses,
  wilayas,
  communes,
  t,
  locale
}: {
  addresses: DeliveryAddress[];
  wilayas: Wilaya[];
  communes: Commune[];
  t: Dictionary;
  locale: Locale;
}) {
  const [state, formAction, pending] = useActionState(saveAddressAction, idleState);
  const [editing, setEditing] = useState<DeliveryAddress | null>(null);
  const [open, setOpen] = useState(addresses.length === 0);
  const [wilayaCode, setWilayaCode] = useState(editing?.wilaya_code ?? addresses[0]?.wilaya_code ?? 16);
  const [feedback, setFeedback] = useState("");
  const [busy, startTransition] = useTransition();
  const router = useRouter();

  const filteredCommunes = useMemo(
    () => communes.filter((commune) => commune.wilaya_code === wilayaCode),
    [communes, wilayaCode]
  );

  const formKey = editing?.id ?? (open ? "new" : "closed");

  function startCreate() {
    setEditing(null);
    setWilayaCode(16);
    setOpen(true);
  }

  function startEdit(address: DeliveryAddress) {
    setEditing(address);
    setWilayaCode(address.wilaya_code);
    setOpen(true);
  }

  function runAction(action: () => Promise<{ status: string; message?: string }>) {
    setFeedback("");
    startTransition(async () => {
      const result = await action();
      if (result.message) setFeedback(result.message);
      if (result.status === "success") {
        setOpen(false);
        setEditing(null);
        router.refresh();
      }
    });
  }

  return (
    <>
      {feedback ? (
        <div className="notice notice-info" role="status" style={{ marginBottom: 12 }}>
          {feedback}
        </div>
      ) : null}

      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, marginBottom: 14 }}>
        <h2 style={{ fontSize: 15, margin: 0 }}>{t.account.addressesTitle}</h2>
        <button type="button" className="button button-outline button-sm" onClick={startCreate}>
          <Plus size={13} aria-hidden="true" /> {t.account.addAddress}
        </button>
      </div>

      {addresses.length === 0 ? (
        <p className="small muted">{t.account.noAddresses}</p>
      ) : (
        <div className="address-grid">
          {addresses.map((address) => {
            const wilaya = wilayas.find((entry) => entry.code === address.wilaya_code);
            const commune = communes.find((entry) => entry.id === address.commune_id);
            return (
              <div className="address-card" key={address.id}>
                <b>
                  <MapPin size={13} aria-hidden="true" /> {address.label}
                </b>
                {address.is_default ? (
                  <span className="badge badge-success">{t.account.defaultAddress}</span>
                ) : null}
                <p>{address.recipient_name}</p>
                <p>
                  {address.address_line}
                  {address.landmark ? ` · ${address.landmark}` : ""}
                </p>
                <p>
                  {commune
                    ? locale === "ar"
                      ? commune.name_ar
                      : locale === "en"
                        ? commune.name_en
                        : commune.name_fr
                    : address.commune_id}
                  {wilaya ? ` · ${wilaya.name_fr}` : ""}
                </p>
                <span className="small muted" dir="ltr">
                  {address.phone}
                </span>
                <div className="address-actions">
                  <button type="button" onClick={() => startEdit(address)}>
                    {t.account.editAddress}
                  </button>
                  {!address.is_default ? (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => runAction(() => setDefaultAddressAction(address.id))}
                    >
                      {t.account.setDefault}
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className="danger"
                    disabled={busy}
                    onClick={() => {
                      if (!window.confirm(t.account.deleteAddressConfirm)) return;
                      runAction(() => deleteAddressAction(address.id));
                    }}
                  >
                    {t.account.deleteAddress}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {open ? (
        <form
          key={formKey}
          action={formAction}
          className="admin-form"
          style={{ marginTop: 18, borderTop: "1px solid #eef0ec", paddingTop: 16 }}
        >
          <h3 style={{ margin: 0, fontSize: 13 }}>
            {editing ? t.account.editAddress : t.account.addAddress}
          </h3>
          {editing ? <input type="hidden" name="addressId" value={editing.id} /> : null}
          {state.status === "error" ? (
            <div className="notice notice-error" role="alert">
              {state.message ?? t.errors.invalid_input}
            </div>
          ) : null}
          {state.status === "success" ? (
            <div className="notice notice-success" role="status">
              {state.message}
            </div>
          ) : null}
          <div className="form-grid">
            <div className="field">
              <label htmlFor="address-label">{t.checkout.label}</label>
              <input
                id="address-label"
                name="label"
                defaultValue={editing?.label ?? "Domicile"}
                maxLength={50}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="address-recipient">{t.checkout.recipient}</label>
              <input
                id="address-recipient"
                name="recipientName"
                defaultValue={editing?.recipient_name ?? ""}
                maxLength={120}
                autoComplete="name"
                required
              />
            </div>
            <div className="field">
              <label htmlFor="address-phone">{t.checkout.phone}</label>
              <input
                id="address-phone"
                name="phone"
                type="tel"
                dir="ltr"
                defaultValue={editing?.phone ?? ""}
                maxLength={24}
                autoComplete="tel"
                required
              />
            </div>
            <div className="field">
              <label htmlFor="address-wilaya">{t.checkout.wilaya}</label>
              <select
                id="address-wilaya"
                name="wilayaCode"
                value={wilayaCode}
                onChange={(event) => setWilayaCode(Number(event.target.value))}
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
            <div className="field">
              <label htmlFor="address-commune">{t.checkout.commune}</label>
              <select
                id="address-commune"
                name="communeId"
                defaultValue={editing?.commune_id ?? ""}
                required
                key={`${formKey}-${wilayaCode}`}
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
            </div>
            <div className="field span-2">
              <label htmlFor="address-line">{t.checkout.addressLine}</label>
              <input
                id="address-line"
                name="addressLine"
                defaultValue={editing?.address_line ?? ""}
                maxLength={300}
                autoComplete="street-address"
                required
              />
            </div>
            <div className="field span-2">
              <label htmlFor="address-landmark">{t.checkout.landmark}</label>
              <input
                id="address-landmark"
                name="landmark"
                defaultValue={editing?.landmark ?? ""}
                maxLength={200}
              />
            </div>
          </div>
          <label className="checkbox-row">
            <input
              type="checkbox"
              name="isDefault"
              defaultChecked={editing?.is_default ?? addresses.length === 0}
            />
            {t.account.defaultAddress}
          </label>
          <div className="form-actions">
            <button type="submit" className="button button-dark button-sm" disabled={pending}>
              {pending ? t.common.saving : t.common.save}
            </button>
            <button
              type="button"
              className="text-link small"
              onClick={() => {
                setOpen(false);
                setEditing(null);
              }}
            >
              {t.common.cancel}
            </button>
          </div>
        </form>
      ) : null}
    </>
  );
}
