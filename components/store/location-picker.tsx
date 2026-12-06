"use client";

import { Check, ChevronDown, MapPin, Search, X } from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore
} from "react";

import type { StorefrontCopy } from "@/lib/i18n/storefront";
import type { Locale, Wilaya } from "@/lib/types";

export const WILAYA_STORAGE_KEY = "dawacare_wilaya_v1";

export function LocationPicker({
  wilayas,
  locale,
  copy,
  preview = false
}: {
  wilayas: Wilaya[];
  locale: Locale;
  copy: StorefrontCopy;
  preview?: boolean;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const synced = useSyncExternalStore(
    useCallback(() => {
      const onStorage = () => {};
      window.addEventListener("storage", onStorage);
      return () => window.removeEventListener("storage", onStorage);
    }, []),
    useCallback(() => {
      try {
        const stored = Number(window.localStorage.getItem(WILAYA_STORAGE_KEY));
        if (
          Number.isFinite(stored) &&
          wilayas.some((wilaya) => wilaya.code === stored)
        ) {
          return stored;
        }
      } catch {
        // Storage unavailable in private mode.
      }
      return null;
    }, [wilayas]),
    // Server snapshot: nothing is stored yet, so render the default.
    () => null
  );

  // The preview catalogue is centred on Algiers; show that as the starting
  // location until the visitor actively picks another wilaya.
  const previewDefault = preview && wilayas.some((wilaya) => wilaya.code === 16) ? 16 : null;
  const displaySelected = selected ?? synced ?? previewDefault;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      window.setTimeout(() => searchRef.current?.focus(), 30);
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return wilayas;
    return wilayas.filter((wilaya) =>
      [wilaya.name_fr, wilaya.name_ar, wilaya.name_en, String(wilaya.code)]
        .join(" ")
        .toLowerCase()
        .includes(term)
    );
  }, [query, wilayas]);

  const selectedWilaya = wilayas.find((wilaya) => wilaya.code === displaySelected);
  const selectedName = selectedWilaya
    ? locale === "ar"
      ? selectedWilaya.name_ar
      : locale === "en"
        ? selectedWilaya.name_en
        : selectedWilaya.name_fr
    : "";

  function choose(code: number) {
    setSelected(code);
    try {
      window.localStorage.setItem(WILAYA_STORAGE_KEY, String(code));
      window.dispatchEvent(new CustomEvent("dawacare:wilaya", { detail: code }));
    } catch {
      // The choice still applies to this page.
    }
    setOpen(false);
  }

  return (
    <>
      <button
        type="button"
        className="location-button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label={
          selectedWilaya
            ? `${copy.header.deliverTo} ${selectedName}`
            : copy.header.chooseWilaya
        }
      >
        <span className="location-icon" aria-hidden="true">
          <MapPin size={17} />
        </span>
        <span className="location-text">
          <small>{copy.header.deliverTo}</small>
          <b>{selectedWilaya ? selectedName : copy.header.chooseWilaya}</b>
        </span>
        <ChevronDown size={14} aria-hidden="true" className="location-chevron" />
      </button>

      <dialog
        ref={dialogRef}
        className="location-dialog"
        aria-labelledby="location-dialog-title"
        onClose={() => {
          setOpen(false);
          setQuery("");
        }}
        onClick={(event) => {
          if (event.target === dialogRef.current) setOpen(false);
        }}
      >
        <div className="location-panel">
          <header className="location-head">
            <div>
              <span className="eyebrow">{copy.location.title}</span>
              <h2 id="location-dialog-title">{copy.header.chooseWilaya}</h2>
              <p>{copy.location.body}</p>
            </div>
            <button
              type="button"
              className="icon-button location-close"
              aria-label={copy.location.close}
              onClick={() => setOpen(false)}
            >
              <X size={18} />
            </button>
          </header>

          <label className="location-search">
            <Search size={16} aria-hidden="true" />
            <span className="sr-only">{copy.location.search}</span>
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={copy.location.search}
              autoComplete="off"
            />
            {query ? (
              <button
                type="button"
                aria-label={copy.common.reset}
                onClick={() => setQuery("")}
              >
                <X size={14} />
              </button>
            ) : null}
          </label>

          <div className="location-list" role="listbox" aria-label={copy.location.title}>
            {filtered.length === 0 ? (
              <p className="location-empty">{copy.common.empty}</p>
            ) : (
              filtered.map((wilaya) => {
                const name =
                  locale === "ar"
                    ? wilaya.name_ar
                    : locale === "en"
                      ? wilaya.name_en
                      : wilaya.name_fr;
                const active = wilaya.code === selected;
                return (
                  <button
                    key={wilaya.code}
                    type="button"
                    role="option"
                    aria-selected={active}
                    className={active ? "location-option selected" : "location-option"}
                    onClick={() => choose(wilaya.code)}
                  >
                    <span className="location-code">{String(wilaya.code).padStart(2, "0")}</span>
                    <span>{name}</span>
                    {active ? <Check size={15} aria-hidden="true" /> : null}
                  </button>
                );
              })
            )}
          </div>

          <p className="location-note">
            <MapPin size={13} aria-hidden="true" /> {copy.pages.deliveryNote}
          </p>
        </div>
      </dialog>
    </>
  );
}
