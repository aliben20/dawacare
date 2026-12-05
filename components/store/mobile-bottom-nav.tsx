"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Home, LayoutGrid, ShoppingCart, UserRound } from "lucide-react";

import { useCart } from "@/components/cart/cart-provider";
import type { Locale } from "@/lib/types";

const navCopy: Record<
  Locale,
  { home: string; shop: string; wishlist: string; account: string; cart: string }
> = {
  fr: {
    home: "Accueil",
    shop: "Boutique",
    wishlist: "Favoris",
    account: "Compte",
    cart: "Panier"
  },
  ar: {
    home: "الرئيسية",
    shop: "المتجر",
    wishlist: "المفضلة",
    account: "الحساب",
    cart: "السلة"
  },
  en: {
    home: "Home",
    shop: "Shop",
    wishlist: "Wishlist",
    account: "Account",
    cart: "Cart"
  }
};

export function MobileBottomNav({
  locale,
  signedIn
}: {
  locale: Locale;
  signedIn: boolean;
}) {
  const pathname = usePathname();
  const { count, hydrated } = useCart();
  const copy = navCopy[locale];

  const items = [
    { href: "/", label: copy.home, Icon: Home, active: pathname === "/" },
    {
      href: "/shop",
      label: copy.shop,
      Icon: LayoutGrid,
      active: pathname === "/shop" || pathname.startsWith("/category/") || pathname.startsWith("/product/")
    },
    {
      href: "/shop?featured=true",
      label: copy.wishlist,
      Icon: Heart,
      active: false
    },
    {
      href: signedIn ? "/account" : "/login?next=%2Faccount",
      label: copy.account,
      Icon: UserRound,
      active: pathname.startsWith("/account") || pathname === "/login"
    },
    {
      href: "/cart",
      label: copy.cart,
      Icon: ShoppingCart,
      active: pathname === "/cart" || pathname.startsWith("/checkout")
    }
  ];

  return (
    <nav className="dc-mobile-bottom-nav" aria-label={locale === "ar" ? "التنقل الرئيسي" : locale === "en" ? "Primary navigation" : "Navigation principale"}>
      {items.map(({ href, label, Icon, active }) => (
        <Link
          key={label}
          href={href}
          className={active ? "is-active" : undefined}
          aria-current={active ? "page" : undefined}
        >
          <span className="dc-mobile-bottom-icon" aria-hidden="true">
            <Icon size={25} strokeWidth={active ? 2.6 : 2.15} fill={label === copy.home && active ? "currentColor" : "none"} />
            {label === copy.cart && hydrated && count > 0 ? (
              <i>{count > 99 ? "99+" : count}</i>
            ) : null}
          </span>
          <b>{label}</b>
        </Link>
      ))}
    </nav>
  );
}
