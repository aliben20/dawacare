import { NextResponse, type NextRequest } from "next/server";

import { localeCookieName, normalizeLocale } from "@/lib/i18n/config";

export function GET(request: NextRequest) {
  const lang = normalizeLocale(request.nextUrl.searchParams.get("lang"));
  const requestedNext = request.nextUrl.searchParams.get("next") ?? "/";
  const safeNext =
    requestedNext.startsWith("/") && !requestedNext.startsWith("//")
      ? requestedNext
      : "/";

  const redirect = NextResponse.redirect(new URL(safeNext, request.url));
  redirect.cookies.set(localeCookieName, lang, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    httpOnly: false
  });
  return redirect;
}
