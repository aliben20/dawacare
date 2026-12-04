"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronDown, Grid2X2, Headset, Sparkles, Truck } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

import type { StorefrontCopy } from "@/lib/i18n/storefront";
import type { Locale, StorefrontCategory } from "@/lib/types";

function categoryName(category: StorefrontCategory, locale: Locale) {
  return locale === "ar"
    ? category.name_ar
    : locale === "en"
      ? category.name_en
      : category.name_fr;
}

export function MegaMenu({
  categories,
  locale,
  copy
}: {
  categories: StorefrontCategory[];
  locale: Locale;
  copy: StorefrontCopy;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  return (
    <div
      className="mega-wrapper"
      ref={wrapperRef}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.stopPropagation();
          setOpen(false);
          buttonRef.current?.focus();
        }
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        className="mega-trigger"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        <Grid2X2 size={16} aria-hidden="true" />
        {copy.header.allCategories}
        <ChevronDown size={13} aria-hidden="true" className={open ? "rotated" : undefined} />
      </button>

      <div
        id={panelId}
        className={open ? "mega-panel open" : "mega-panel"}
        hidden={!open}
      >
        <div className="mega-main">
          <div className="mega-heading">
            <div>
              <span className="eyebrow">{copy.mega.title}</span>
              <p>{copy.mega.body}</p>
            </div>
            <Link href="/shop" className="text-link small" onClick={() => setOpen(false)}>
              {copy.mega.all} <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>

          <div className="mega-grid">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/category/${category.slug}`}
                className="mega-category"
                onClick={() => setOpen(false)}
              >
                <span className="mega-thumb">
                  {category.image_url ? (
                    <Image
                      src={category.image_url}
                      alt=""
                      width={92}
                      height={92}
                      sizes="92px"
                    />
                  ) : (
                    <Sparkles size={22} aria-hidden="true" />
                  )}
                </span>
                <span>
                  <b>{categoryName(category, locale)}</b>
                  <small>
                    {category.product_count} {copy.common.products}
                  </small>
                </span>
              </Link>
            ))}
          </div>
        </div>

        <aside className="mega-aside">
          <span className="mega-aside-icon" aria-hidden="true">
            <Headset size={20} />
          </span>
          <h3>{copy.mega.helpTitle}</h3>
          <p>{copy.mega.helpBody}</p>
          <Link href="/contact" className="button button-dark button-sm" onClick={() => setOpen(false)}>
            {copy.mega.helpCta} <ArrowRight size={14} aria-hidden="true" />
          </Link>
          <div className="mega-links">
            <Link href="/shop?sort=newest" onClick={() => setOpen(false)}>
              <Sparkles size={15} aria-hidden="true" /> {copy.mega.newArrivals}
            </Link>
            <Link href="/delivery" onClick={() => setOpen(false)}>
              <Truck size={15} aria-hidden="true" /> {copy.mega.delivery}
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
