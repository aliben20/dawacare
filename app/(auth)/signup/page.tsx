import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { SignupForm } from "@/components/auth/signup-form";
import { getViewer } from "@/lib/auth/session";
import { getDictionary } from "@/lib/i18n/server";

export const metadata: Metadata = { title: "Créer un compte" };

export default async function SignupPage() {
  const { t } = await getDictionary();
  const viewer = await getViewer();
  if (viewer.user) redirect("/account");

  return <SignupForm t={t} />;
}
