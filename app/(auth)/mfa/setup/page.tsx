import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { MfaSetup } from "@/components/auth/mfa-setup";
import { getViewer } from "@/lib/auth/session";
import { getDictionary } from "@/lib/i18n/server";

export const metadata: Metadata = { title: "Configurer la double authentification" };

function safeNext(value: string | string[] | undefined): string {
  if (typeof value !== "string") return "/account/security";
  if (!value.startsWith("/") || value.startsWith("//")) return "/account/security";
  return value.slice(0, 300);
}

export default async function MfaSetupPage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const { t } = await getDictionary();
  const viewer = await getViewer();
  const next = safeNext(params.next);

  if (!viewer.user) {
    redirect(`/login?next=${encodeURIComponent(next)}`);
  }

  return <MfaSetup t={t} next={next} />;
}
