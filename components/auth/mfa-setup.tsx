"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AlertTriangle, Loader2, ShieldCheck } from "lucide-react";

import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import type { Dictionary } from "@/lib/i18n/dictionary";

interface EnrolledFactor {
  id: string;
  friendlyName: string | null;
  createdAt: string;
}

export function MfaSetup({ t, next }: { t: Dictionary; next: string }) {
  const [verified, setVerified] = useState<EnrolledFactor[]>([]);
  const [factorId, setFactorId] = useState("");
  const [secret, setSecret] = useState("");
  const [uri, setUri] = useState("");
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function loadFactors() {
    try {
      const supabase = createSupabaseBrowserClient();
      const { data, error } = await supabase.auth.mfa.listFactors();
      if (error) throw error;
      setVerified(
        (data?.totp ?? [])
          .filter((factor) => factor.status === "verified")
          .map((factor) => ({
            id: factor.id,
            friendlyName: factor.friendly_name ?? null,
            createdAt: factor.created_at
          }))
      );
      setStatus("ready");
    } catch {
      setStatus("error");
      setMessage(t.errors.not_configured);
    }
  }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const supabase = createSupabaseBrowserClient();
        const { data, error } = await supabase.auth.mfa.listFactors();
        if (error) throw error;
        if (cancelled) return;
        setVerified(
          (data?.totp ?? [])
            .filter((factor) => factor.status === "verified")
            .map((factor) => ({
              id: factor.id,
              friendlyName: factor.friendly_name ?? null,
              createdAt: factor.created_at
            }))
        );
        setStatus("ready");
      } catch {
        if (cancelled) return;
        setStatus("error");
        setMessage(t.errors.not_configured);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function beginEnrollment() {
    setPending(true);
    setMessage("");
    try {
      const supabase = createSupabaseBrowserClient();
      const { data, error } = await supabase.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: "DAWACARE"
      });
      if (error || !data) throw error ?? new Error("ENROLL_FAILED");
      const unverified = (await supabase.auth.mfa.listFactors()).data?.all ?? [];
      for (const factor of unverified) {
        if (
          factor.factor_type === "totp" &&
          factor.status === "unverified" &&
          factor.id !== data.id
        ) {
          await supabase.auth.mfa.unenroll({ factorId: factor.id });
        }
      }
      setFactorId(data.id);
      setSecret(data.totp.secret);
      setUri(data.totp.uri);
    } catch {
      setMessage(t.errors.generic);
    } finally {
      setPending(false);
    }
  }

  async function confirmEnrollment() {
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
      window.location.assign(next);
    } catch {
      setMessage(t.errors.generic);
    } finally {
      setPending(false);
    }
  }

  async function removeFactor(id: string) {
    if (!window.confirm(t.auth.mfaRemoveConfirm)) return;
    setPending(true);
    setMessage("");
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.mfa.unenroll({ factorId: id });
      if (error) {
        setMessage(t.errors.generic);
        return;
      }
      await loadFactors();
    } catch {
      setMessage(t.errors.generic);
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <h2>{t.auth.mfaSetupTitle}</h2>
      <p>{t.auth.mfaSetupSubtitle}</p>

      {status === "error" ? (
        <div className="notice notice-error" role="alert">
          <AlertTriangle size={15} aria-hidden="true" />
          <div>{message}</div>
        </div>
      ) : null}

      {status === "loading" ? (
        <p className="small muted" role="status">
          <Loader2 size={14} className="spin" aria-hidden="true" /> {t.common.loading}
        </p>
      ) : null}

      {status === "ready" && verified.length > 0 && !factorId ? (
        <div className="mfa-box">
          <strong>{t.auth.mfaEnabled}</strong>
          <ul style={{ margin: "10px 0 0", paddingInlineStart: 18 }}>
            {verified.map((factor) => (
              <li key={factor.id}>
                {factor.friendlyName || "TOTP"} ·{" "}
                {new Date(factor.createdAt).toLocaleDateString()}
                <button
                  type="button"
                  className="text-link text-danger"
                  style={{ marginInlineStart: 10, fontSize: 10 }}
                  disabled={pending}
                  onClick={() => void removeFactor(factor.id)}
                >
                  {t.common.delete}
                </button>
              </li>
            ))}
          </ul>
          <div className="form-actions">
            {next.startsWith("/admin") ? (
              <Link href={`/mfa?next=${encodeURIComponent(next)}`} className="button button-dark button-sm">
                {t.auth.verify}
              </Link>
            ) : (
              <Link href={next} className="button button-outline button-sm">
                {t.common.continue}
              </Link>
            )}
          </div>
        </div>
      ) : null}

      {status === "ready" && !factorId ? (
        <button
          type="button"
          className="button button-dark"
          disabled={pending}
          onClick={() => void beginEnrollment()}
        >
          {pending ? <Loader2 size={15} className="spin" /> : <ShieldCheck size={15} />}
          {t.account.manageMfa}
        </button>
      ) : null}

      {factorId ? (
        <>
          {message ? (
            <div className="notice notice-error" role="alert">
              <AlertTriangle size={14} aria-hidden="true" />
              <div>{message}</div>
            </div>
          ) : null}
          <div className="mfa-box">
            <span>{t.auth.mfaSecret}</span>
            <code className="mfa-secret">{secret}</code>
            <p style={{ marginBottom: 0 }}>
              {t.auth.mfaQr}: <span className="mono">{uri}</span>
            </p>
          </div>
          <form
            className="auth-form"
            onSubmit={(event) => {
              event.preventDefault();
              void confirmEnrollment();
            }}
          >
            <div className="field">
              <label htmlFor="mfa-setup-code">{t.auth.mfaCode}</label>
              <input
                id="mfa-setup-code"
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
              {t.auth.verify}
            </button>
          </form>
        </>
      ) : null}

      <div className="auth-links">
        <Link href="/account/security">{t.account.security}</Link>
      </div>
    </>
  );
}
