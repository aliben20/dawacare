"use client";

import Link from "next/link";
import { Check, Minus, Plus, ShoppingBag } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { useCart } from "@/components/cart/cart-provider";
import type { StorefrontProduct } from "@/lib/types";

export function ProductPurchase({
  product,
  displayName,
  addLabel,
  addedLabel,
  outOfStockLabel,
  viewCartLabel,
  t
}: {
  product: StorefrontProduct;
  displayName: string;
  addLabel: string;
  addedLabel: string;
  outOfStockLabel: string;
  viewCartLabel: string;
  t: { quantity: string };
}) {
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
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
        aria-label={`${displayName}: ${outOfStockLabel}`}
      >
        {outOfStockLabel}
      </button>
    );
  }

  return (
    <div className="product-purchase">
      <div className="product-buy">
        <div className="qty-control">
          <button
            type="button"
            aria-label={`${t.quantity}: −`}
            onClick={() => setQuantity((value) => Math.max(1, value - 1))}
          >
            <Minus size={14} aria-hidden="true" />
          </button>
          <label className="sr-only" htmlFor="product-quantity">
            {t.quantity}
          </label>
          <input
            id="product-quantity"
            type="number"
            inputMode="numeric"
            min={1}
            max={50}
            value={quantity}
            onChange={(event) =>
              setQuantity(Math.min(50, Math.max(1, Number(event.target.value) || 1)))
            }
          />
          <button
            type="button"
            aria-label={`${t.quantity}: +`}
            onClick={() => setQuantity((value) => Math.min(50, value + 1))}
          >
            <Plus size={14} aria-hidden="true" />
          </button>
        </div>
        <button
          type="button"
          className="button button-dark"
          aria-label={`${addLabel}: ${displayName}`}
          onClick={() => {
            addItem(
              {
                productId: product.id,
                slug: product.slug,
                name: displayName,
                price: product.price_dzd,
                imageUrl: product.image_url
              },
              quantity
            );
            setAdded(true);
            if (timer.current) clearTimeout(timer.current);
            timer.current = setTimeout(() => setAdded(false), 2500);
          }}
        >
          {added ? <Check size={16} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}
          <span aria-live="polite">{added ? addedLabel : addLabel}</span>
        </button>
      </div>
      {added ? (
        <Link href="/cart" className="text-link product-view-cart">
          <ShoppingBag size={14} aria-hidden="true" /> {viewCartLabel}
        </Link>
      ) : null}
    </div>
  );
}
