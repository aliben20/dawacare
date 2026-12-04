import type { Metadata } from "next";

import { ForgotForm } from "@/components/auth/forgot-form";
import { getDictionary } from "@/lib/i18n/server";

export const metadata: Metadata = { title: "Mot de passe oublié" };

export default async function ForgotPasswordPage() {
  const { t } = await getDictionary();
  return <ForgotForm t={t} />;
}
