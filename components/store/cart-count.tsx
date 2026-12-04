"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";

import { useCart } from "@/components/cart/cart-provider";

export function CartCount({ label }: { label: string }) {
  const { count, hydrated } = useCart();
  const countLabel = hydrated && count ? ` (${count})` : "";

  return (
    <Link href="/cart" className="header-cart" aria-label={`${label}${countLabel}`}>
      <span className="header-cart-icon" aria-hidden="true">
        <ShoppingBag size={19} />
        {hydrated && count > 0 ? <i>{count > 99 ? "99+" : count}</i> : null}
      </span>
      <span className="header-cart-label">{label}</span>
    </Link>
  );
}
