"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { AuthShell } from "@/components/auth-shell";
import { useAuth } from "@/components/auth-provider";
import { Icon } from "@/components/icons";

export default function SignupPage() {
  const { signup } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault(); setError("");
    if (password !== confirm) { setError("Passwords do not match"); return; }
    if (password.length < 8) { setError("Password must be at least 8 characters"); return; }
    setBusy(true);
    try { await signup(email, password); router.replace("/dashboard"); }
    catch (err) { setError(err instanceof Error ? err.message : "Unable to create account"); }
    finally { setBusy(false); }
  }
  return <AuthShell title="Start watching for free" subtitle="Create an account and set up your first meaningful monitor." footer={<>Already have an account? <Link className="text-primary hover:text-accent" href="/login">Log in</Link></>}>
    <form onSubmit={submit} className="space-y-5">
      <Field label="Email" type="email" value={email} onChange={setEmail} autoComplete="email"/>
      <Field label="Password" type="password" value={password} onChange={setPassword} autoComplete="new-password"/>
      <Field label="Confirm password" type="password" value={confirm} onChange={setConfirm} autoComplete="new-password"/>
      {error && <p className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive" role="alert">{error}</p>}
      <button disabled={busy} className="btn-primary w-full" type="submit">{busy ? "Creating account…" : "Create free account"} {!busy && <Icon name="arrow" className="size-4"/>}</button>
      <p className="text-center text-xs leading-5 text-muted-foreground">By signing up, you agree to SeqOrbit&apos;s <Link href="/terms" className="text-primary hover:text-accent">Terms of Use</Link> and <Link href="/privacy" className="text-primary hover:text-accent">Privacy Policy</Link>.</p>
    </form>
  </AuthShell>;
}

function Field({ label, type, value, onChange, autoComplete }: { label: string; type: string; value: string; onChange: (v: string) => void; autoComplete: string }) {
  return <label className="block"><span className="mb-2 block text-sm font-medium">{label}</span><input className="input" required type={type} value={value} onChange={e => onChange(e.target.value)} autoComplete={autoComplete}/></label>;
}
