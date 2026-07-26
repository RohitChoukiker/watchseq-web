"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { AuthShell } from "@/components/auth-shell";
import { Icon } from "@/components/icons";
import { publicApiFetch } from "@/lib/api";

const GENERIC_MESSAGE = "If that email exists, we've sent a reset link.";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      await publicApiFetch("/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
    } catch {
      // Deliberately use the same response for every outcome so this screen
      // never becomes an account-enumeration oracle.
    } finally {
      setMessage(GENERIC_MESSAGE);
      setBusy(false);
    }
  }

  return <AuthShell
    title="Reset your password"
    subtitle="Enter the email address for your WatchSeq account."
    footer={<>Remembered it? <Link className="text-primary hover:text-accent" href="/login">Back to login</Link></>}
  >
    <form onSubmit={submit} className="space-y-5">
      <label className="block">
        <span className="mb-2 block text-sm font-medium">Email</span>
        <input className="input" required type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)}/>
      </label>
      {message && <p className="rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-sm leading-6 text-primary" role="status">{message}</p>}
      <button disabled={busy} className="btn-primary w-full" type="submit">
        {busy ? "Sending…" : "Send reset link"}
        {!busy && <Icon name="arrow" className="size-4"/>}
      </button>
    </form>
  </AuthShell>;
}
