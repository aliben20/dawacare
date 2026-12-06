"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";

import { useCart } from "@/components/cart/cart-provider";

export function CartCount({ label }: { label: string }) {
  const { count, hydrated } = useCart();
  const visibleCount = hydrated ? count : 0;
  const countLabel = ` (${visibleCount > 99 ? "99+" : visibleCount})`;

  return (
    <Link href="/cart" className="header-cart" aria-label={`${label}${countLabel}`}>
      <span className="header-cart-icon" aria-hidden="true">
        <ShoppingBag size={19} />
        <i>{visibleCount > 99 ? "99+" : visibleCount}</i>
      </span>
      <span className="header-cart-label">{label}</span>
    </Link>
  );
}
