"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AuthShell } from "@/components/auth-shell";
import { Icon } from "@/components/icons";
import { publicApiFetch } from "@/lib/api";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const value = new URLSearchParams(window.location.search).get("token") || "";
    setToken(value);
    if (!value) setError("This reset link is missing its token. Request a new link.");
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (!token) {
      setError("This reset link is invalid. Request a new link.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      await publicApiFetch("/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ token, new_password: password }),
      });
      router.replace("/login?passwordUpdated=1");
    } catch (err) {
      setError(err instanceof Error ? err.message : "This reset link is invalid or expired.");
    } finally {
      setBusy(false);
    }
  }

  return <AuthShell
    title="Choose a new password"
    subtitle="Reset links expire after one hour and can only be used once."
    footer={<>Need another link? <Link className="text-primary hover:text-accent" href="/forgot-password">Request a new one</Link></>}
  >
    <form onSubmit={submit} className="space-y-5">
      <PasswordField label="New password" value={password} onChange={setPassword}/>
      <PasswordField label="Confirm new password" value={confirm} onChange={setConfirm}/>
      {error && <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm leading-6 text-destructive" role="alert"><p>{error}</p><Link href="/forgot-password" className="mt-2 inline-block font-medium underline underline-offset-4">Request a new reset link</Link></div>}
      <button disabled={busy || !token} className="btn-primary w-full" type="submit">
        {busy ? "Updating password…" : "Update password"}
        {!busy && <Icon name="arrow" className="size-4"/>}
      </button>
    </form>
  </AuthShell>;
}

function PasswordField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <label className="block"><span className="mb-2 block text-sm font-medium">{label}</span><input className="input" required minLength={8} type="password" autoComplete="new-password" value={value} onChange={event => onChange(event.target.value)}/></label>;
}
