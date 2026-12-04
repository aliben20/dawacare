import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { LoginForm } from "@/components/auth/login-form";
import { getViewer } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/env";
import { getDictionary } from "@/lib/i18n/server";

export const metadata: Metadata = { title: "Connexion" };

function safeNext(value: string | string[] | undefined): string | undefined {
  if (typeof value !== "string") return undefined;
  if (!value.startsWith("/") || value.startsWith("//")) return undefined;
  return value.slice(0, 300);
}

export default async function LoginPage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const { t } = await getDictionary();
  const viewer = await getViewer();

  if (viewer.user) {
    redirect(viewer.staff?.is_active ? "/admin" : "/account");
  }

  const errorCode = typeof params.error === "string" ? params.error : "";
  const initialError =
    errorCode === "not_configured"
      ? t.errors.not_configured
      : errorCode === "auth_callback"
        ? t.errors.generic
        : undefined;

  return (
    <>
      <LoginForm
        t={t}
        next={safeNext(params.next)}
        initialError={initialError}
        demoAvailable={!isSupabaseConfigured}
      />
    </>
  );
}
