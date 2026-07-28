"use client";

import { useEffect, useRef, useState } from "react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "./auth-provider";

export const SHOW_EMAIL_VERIFICATION_EVENT = "watchseq:show-email-verification";

export function EmailVerificationBanner({ blocking = false }: { blocking?: boolean }) {
  const { user, reloadUser } = useAuth();
  const [dismissed, setDismissed] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const surface = () => {
      setDismissed(false);
      window.setTimeout(() => inputRef.current?.focus(), 0);
    };
    window.addEventListener(SHOW_EMAIL_VERIFICATION_EVENT, surface);
    return () => window.removeEventListener(SHOW_EMAIL_VERIFICATION_EVENT, surface);
  }, []);

  useEffect(() => {
    if (resendSeconds <= 0) return;
    const timer = window.setInterval(
      () => setResendSeconds((seconds) => Math.max(0, seconds - 1)),
      1000,
    );
    return () => window.clearInterval(timer);
  }, [resendSeconds]);

  if (!user || user.email_verified || (!blocking && dismissed)) return null;

  async function verify() {
    if (!/^\d{6}$/.test(code)) {
      setError("Enter the 6-digit code.");
      inputRef.current?.focus();
      return;
    }
    setVerifying(true);
    setError("");
    try {
      await apiFetch<void>("/auth/verify-email", {
        method: "POST",
        body: JSON.stringify({ code }),
      });
      await reloadUser();
      setCode("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid or expired code");
    } finally {
      setVerifying(false);
    }
  }

  async function resend() {
    setError("");
    try {
      await apiFetch<void>("/auth/resend-verification", { method: "POST" });
      setResendSeconds(60);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not resend the code.");
    }
  }

  return (
    <aside
      className={blocking
        ? "mx-auto flex min-h-[calc(100vh-72px)] max-w-xl items-center px-4 py-12 sm:px-6"
        : "mx-auto mt-5 max-w-[90rem] px-4 sm:px-6"}
      aria-label="Email verification"
    >
      <div className={blocking
        ? "w-full rounded-3xl border border-primary/30 bg-primary/[.08] p-7 text-center sm:p-10"
        : "relative rounded-2xl border border-primary/30 bg-primary/[.08] p-4 pr-11 sm:flex sm:items-center sm:gap-4"}
      >
        {!blocking && (
          <button
            type="button"
            onClick={() => setDismissed(true)}
            className="absolute right-3 top-2 text-xl text-muted-foreground hover:text-white"
            aria-label="Dismiss email verification"
          >
            ×
          </button>
        )}
        {blocking ? (
          <>
            <p className="eyebrow">One last step</p>
            <h1 className="display mt-3 text-3xl font-semibold">Verify your email</h1>
            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground">
              We sent a 6-digit code to <span className="text-white">{user.email}</span>.
              Enter it below to open your WatchSeq dashboard.
            </p>
          </>
        ) : (
          <p className="text-sm font-medium">Check your email for a verification code</p>
        )}
        <div className={blocking
          ? "mx-auto mt-7 flex max-w-sm flex-col gap-3 sm:flex-row"
          : "mt-3 flex max-w-sm gap-2 sm:mt-0 sm:flex-1"}
        >
          <input
            ref={inputRef}
            className="input min-w-0 flex-1 font-mono tracking-[.2em]"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            pattern="[0-9]{6}"
            placeholder="6-digit code"
            aria-label="6-digit verification code"
            value={code}
            onChange={(event) => {
              setCode(event.target.value.replace(/\D/g, "").slice(0, 6));
              setError("");
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") void verify();
            }}
          />
          <button type="button" className="btn-primary !min-h-10 !px-4" disabled={verifying} onClick={verify}>
            {verifying ? "Verifying…" : "Verify"}
          </button>
        </div>
        <button
          type="button"
          className={blocking
            ? "mt-5 text-sm font-medium text-primary hover:text-accent disabled:cursor-not-allowed disabled:text-muted-foreground"
            : "mt-3 text-sm font-medium text-primary hover:text-accent disabled:cursor-not-allowed disabled:text-muted-foreground sm:mt-0"}
          disabled={resendSeconds > 0}
          onClick={resend}
        >
          {resendSeconds > 0 ? `Resend in ${resendSeconds}s` : "Resend code"}
        </button>
        {error && (
          <p className={blocking
            ? "mt-4 text-sm text-destructive"
            : "mt-3 text-sm text-destructive sm:absolute sm:left-4 sm:top-full"} role="alert">
            {error}
          </p>
        )}
      </div>
    </aside>
  );
}
