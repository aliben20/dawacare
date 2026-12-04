"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, MapPin, Package, ShieldCheck, UserRound } from "lucide-react";

import type { Dictionary } from "@/lib/i18n/dictionary";

const items = [
  { href: "/account", key: "overview", icon: Home },
  { href: "/account/orders", key: "orders", icon: Package },
  { href: "/account/addresses", key: "addresses", icon: MapPin },
  { href: "/account/profile", key: "profile", icon: UserRound },
  { href: "/account/security", key: "security", icon: ShieldCheck }
] as const;

export function AccountNav({ t }: { t: Dictionary }) {
  const pathname = usePathname() || "/account";

  return (
    <nav className="account-nav" aria-label={t.account.title}>
      {items.map((item) => {
        const active =
          item.href === "/account"
            ? pathname === "/account"
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
          >
            <Icon size={14} aria-hidden="true" /> {t.account[item.key]}
          </Link>
        );
      })}
    </nav>
  );
}
