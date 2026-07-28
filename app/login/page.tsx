"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AuthShell } from "@/components/auth-shell";
import { useAuth } from "@/components/auth-provider";
import { Icon } from "@/components/icons";
import { PasswordField } from "@/components/password-field";
import { isExtensionAuthSource } from "@/lib/extension-auth";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [extensionSource, setExtensionSource] = useState(false);
  const [extensionAuthComplete, setExtensionAuthComplete] = useState(false);
  useEffect(() => {
    setExtensionSource(isExtensionAuthSource());
    if (new URLSearchParams(window.location.search).get("passwordUpdated") === "1") {
      setMessage("Password updated, please log in.");
    }
  }, []);
  async function submit(event: FormEvent) {
    event.preventDefault(); setError(""); setMessage(""); setBusy(true);
    try {
      await login(email, password);
      if (isExtensionAuthSource()) {
        setExtensionAuthComplete(true);
        return;
      }
      const next = new URLSearchParams(window.location.search).get("next");
      router.replace(next?.startsWith("/") ? next : "/dashboard");
    }
    catch (err) { setError(err instanceof Error ? err.message : "Unable to log in"); }
    finally { setBusy(false); }
  }
  return <AuthShell title="Welcome back" subtitle="Log in to see what changed while you were away." footer={<>New to WatchSeq? <Link className="text-primary hover:text-accent" href={extensionSource ? "/signup?source=extension" : "/signup"}>Create an account</Link></>}>
    <form onSubmit={submit} className="space-y-5">
      <Field label="Email" type="email" value={email} onChange={setEmail} autoComplete="email"/>
      <PasswordField
        label="Password"
        required
        value={password}
        onChange={event => setPassword(event.target.value)}
        autoComplete="current-password"
        labelEnd={<Link className="text-xs text-primary hover:text-accent" href="/forgot-password">Forgot password?</Link>}
      />
      {extensionAuthComplete && <p className="rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-sm text-primary" role="status">You&apos;re signed in — you can return to the extension now.</p>}
      {message && <p className="rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-sm text-primary" role="status">{message}</p>}
      {error && <p className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive" role="alert">{error}</p>}
      <button disabled={busy} className="btn-primary w-full" type="submit">{busy ? "Logging in…" : "Log in"} {!busy && <Icon name="arrow" className="size-4"/>}</button>
    </form>
  </AuthShell>;
}

function Field({ label, type, value, onChange, autoComplete }: { label: string; type: string; value: string; onChange: (v: string) => void; autoComplete: string }) {
  return <label className="block"><span className="mb-2 block text-sm font-medium">{label}</span><input className="input" required type={type} value={value} onChange={e => onChange(e.target.value)} autoComplete={autoComplete}/></label>;
}
