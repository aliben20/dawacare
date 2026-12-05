"use client";

import { Check, Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { useCart } from "@/components/cart/cart-provider";
import type { StorefrontProduct } from "@/lib/types";

interface Props {
  product: Pick<StorefrontProduct, "id" | "slug" | "price_dzd" | "image_url" | "in_stock"> & {
    displayName: string;
  };
  addLabel: string;
  addedLabel: string;
  outOfStockLabel: string;
}

export function AddToCartButton({
  product,
  addLabel,
  addedLabel,
  outOfStockLabel
}: Props) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  if (!product.in_stock) {
    return (
      <button
        type="button"
        className="button button-dark"
        disabled
        aria-label={`${product.displayName}: ${outOfStockLabel}`}
      >
        {outOfStockLabel}
      </button>
    );
  }

  return (
    <button
      type="button"
      className="button button-dark"
      aria-label={`${addLabel}: ${product.displayName}`}
      onClick={() => {
        addItem({
          productId: product.id,
          slug: product.slug,
          name: product.displayName,
          price: product.price_dzd,
          imageUrl: product.image_url
        });
        setAdded(true);
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => setAdded(false), 1800);
      }}
    >
      {added ? <Check size={15} aria-hidden="true" /> : <Plus size={15} aria-hidden="true" />}
      <span aria-live="polite">{added ? addedLabel : addLabel}</span>
    </button>
  );
}
