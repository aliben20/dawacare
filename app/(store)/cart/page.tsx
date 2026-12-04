import type { Metadata } from "next";

import { CartView } from "@/components/store/cart-view";
import { getDictionary } from "@/lib/i18n/server";

export const metadata: Metadata = { title: "Panier" };

export default async function CartPage() {
  const { locale, t } = await getDictionary();
  return <CartView t={t} locale={locale} />;
}
