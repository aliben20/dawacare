"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AlertTriangle, Loader2, ShieldCheck } from "lucide-react";

import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import type { Dictionary } from "@/lib/i18n/dictionary";

export function MfaChallenge({ t, next }: { t: Dictionary; next: string }) {
  const router = useRouter();
  const [factorId, setFactorId] = useState("");
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const supabase = createSupabaseBrowserClient();
        const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
        if (aal?.currentLevel === "aal2") {
          router.replace(next);
          return;
        }
        const { data: factors } = await supabase.auth.mfa.listFactors();
        const verified = (factors?.totp ?? []).filter(
          (factor) => factor.status === "verified"
        );
        if (verified.length === 0) {
          router.replace(`/mfa/setup?next=${encodeURIComponent(next)}`);
          return;
        }
        if (!cancelled) {
          setFactorId(verified[0].id);
          setStatus("ready");
        }
      } catch {
        if (!cancelled) {
          setStatus("error");
          setMessage(t.errors.not_configured);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [next, router, t.errors.not_configured]);

  async function verify() {
    if (!/^[0-9]{6}$/.test(code)) {
      setMessage(t.auth.mfaInvalid);
      return;
    }
    setPending(true);
    setMessage("");
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.mfa.challengeAndVerify({
        factorId,
        code
      });
      if (error) {
        setMessage(t.auth.mfaInvalid);
        return;
      }
      router.replace(next);
      router.refresh();
    } catch {
      setMessage(t.errors.generic);
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <h2>{t.auth.mfaTitle}</h2>
      <p>{t.auth.mfaSubtitle}</p>

      {status === "loading" ? (
        <p className="small muted" role="status">
          <Loader2 size={14} className="spin" aria-hidden="true" /> {t.common.loading}
        </p>
      ) : null}

      {status === "error" ? (
        <div className="notice notice-error" role="alert">
          <AlertTriangle size={15} aria-hidden="true" />
          <div>{message}</div>
        </div>
      ) : null}

      {status === "ready" ? (
        <form
          className="auth-form"
          onSubmit={(event) => {
            event.preventDefault();
            void verify();
          }}
        >
          {message ? (
            <div className="notice notice-error" role="alert">
              <AlertTriangle size={14} aria-hidden="true" />
              <div>{message}</div>
            </div>
          ) : null}
          <div className="field">
            <label htmlFor="mfa-code">{t.auth.mfaCode}</label>
            <input
              id="mfa-code"
              name="code"
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              autoComplete="one-time-code"
              value={code}
              onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
              required
              autoFocus
            />
          </div>
          <button type="submit" className="button button-dark" disabled={pending}>
            {pending ? <Loader2 size={15} className="spin" /> : <ShieldCheck size={15} />}
            {pending ? t.common.loading : t.auth.verify}
          </button>
        </form>
      ) : null}

      <div className="auth-links">
        <Link href="/account/security">{t.account.security}</Link>
        <button
          type="button"
          className="text-link small muted"
          onClick={async () => {
            try {
              const supabase = createSupabaseBrowserClient();
              await supabase.auth.signOut();
            } finally {
              router.replace("/login");
            }
          }}
        >
          {t.auth.signOut}
        </button>
      </div>
    </>
  );
}
