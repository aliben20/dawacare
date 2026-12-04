import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { MfaChallenge } from "@/components/auth/mfa-challenge";
import { getViewer } from "@/lib/auth/session";
import { getDictionary } from "@/lib/i18n/server";

export const metadata: Metadata = { title: "Vérification en deux étapes" };

function safeNext(value: string | string[] | undefined): string {
  if (typeof value !== "string") return "/account";
  if (!value.startsWith("/") || value.startsWith("//")) return "/account";
  return value.slice(0, 300);
}

export default async function MfaPage({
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

  return <MfaChallenge t={t} next={next} />;
}
