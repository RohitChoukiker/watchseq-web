"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError, apiFetch } from "@/lib/api";
import type { BillingStatus, Usage as UsageData } from "@/lib/types";
import { Icon } from "@/components/icons";
import { SHOW_EMAIL_VERIFICATION_EVENT } from "@/components/email-verification-banner";
import { rememberExtensionBillingSource } from "@/lib/extension-auth";

export default function BillingPage() {
  const [status, setStatus] = useState<BillingStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [usage, setUsage] = useState<UsageData | null>(null);
  const load = useCallback(async () => {
    try {
      const [billing, liveUsage] = await Promise.all([
        apiFetch<BillingStatus>("/billing/status"),
        apiFetch<UsageData>("/usage"),
      ]);
      setStatus(billing);
      setUsage(liveUsage);
    }
    catch (err) { setError(err instanceof Error ? err.message : "Could not load billing"); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => {
    rememberExtensionBillingSource();
    load();
  }, [load]);
  async function upgrade() {
    setBusy(true); setError("");
    try {
      const response = await apiFetch<{ checkout_url: string }>("/billing/checkout", { method: "POST" });
      if (!response.checkout_url) throw new Error("Checkout URL was not returned");
      window.location.href = response.checkout_url;
    } catch (err) {
      if (err instanceof ApiError && err.status === 403) {
        window.dispatchEvent(new Event(SHOW_EMAIL_VERIFICATION_EVENT));
      }
      setError(err instanceof Error ? err.message : "Could not start checkout");
      setBusy(false);
    }
  }
  if (loading) return <div className="flex min-h-[60vh] items-center justify-center"><div className="size-8 animate-spin rounded-full border-2 border-border border-t-primary"/></div>;
  const pro = status?.plan?.toLowerCase() === "pro";
  return <>
    <div><p className="eyebrow">Account</p><h1 className="display mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Plan & billing</h1><p className="mt-2 text-muted-foreground">Manage your WatchSeq plan and see this month&apos;s usage.</p></div>
    {error && <p className="mt-6 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>}
    <div className="mt-8 grid gap-6 lg:grid-cols-[1.2fr_.8fr]">
      <section className={`rounded-3xl border p-7 sm:p-9 ${pro ? "border-primary/35 bg-primary/[.065]" : "border-border bg-card/70"}`}>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between"><div><span className={`inline-flex rounded-full border px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider ${pro ? "border-primary/30 bg-primary/10 text-primary" : "border-border text-muted-foreground"}`}>{status?.subscription_status || "active"}</span><h2 className="display mt-5 text-3xl font-semibold">{pro ? "Pro plan" : "Free plan"}</h2><p className="mt-2 text-muted-foreground">{pro ? "Faster checks, more monitors, no extraction limits." : "Everything you need to try meaningful monitoring."}</p></div>{pro && <span className="icon-box !size-14 !rounded-2xl"><Icon name="spark" className="size-6"/></span>}</div>
        {status?.current_period_end && <p className="mt-6 text-sm text-muted-foreground">Current period ends <span className="text-white">{new Date(status.current_period_end).toLocaleDateString(undefined, { dateStyle: "long" })}</span></p>}
        {!pro && <div className="mt-8 border-t border-border pt-7"><p className="text-sm leading-6 text-muted-foreground">Upgrade is completed through Razorpay&apos;s secure checkout. Your exact charge and billing currency are shown before confirmation.</p><button disabled={busy} onClick={upgrade} className="btn-primary mt-5">{busy ? "Opening checkout…" : "Upgrade to Pro"} {!busy && <Icon name="arrow" className="size-4"/>}</button></div>}
      </section>
      <section className="card p-7"><p className="eyebrow">This month</p><h2 className="display mt-3 text-xl font-semibold">Usage</h2><div className="mt-7 space-y-7"><Usage label="Monitors" used={usage?.monitor_count || 0} limit={usage?.monitor_limit || 0}/><Usage label="Extractions" used={usage?.extractions_used_this_month || 0} limit={usage?.extraction_limit ?? "Unlimited"}/></div></section>
    </div>
    <div className="mt-6 card flex items-start gap-4 p-5"><Icon name="shield" className="mt-0.5 size-5 shrink-0 text-primary"/><div><p className="text-sm font-medium">Payment state comes from the WatchSeq backend</p><p className="mt-1 text-sm leading-6 text-muted-foreground">Plan access changes only after Razorpay&apos;s signed webhook is verified. This dashboard does not grant access based on the redirect alone.</p></div></div>
  </>;
}

function Usage({ label, used, limit }: { label: string; used: number; limit: number | string }) {
  const percent = typeof limit === "number" ? Math.min(100, (used / limit) * 100) : 0;
  return <div><div className="flex items-center justify-between text-sm"><span className="text-muted-foreground">{label}</span><span>{used} <span className="text-muted-foreground">/ {limit}</span></span></div>{typeof limit === "number" ? <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/[.07]"><div className="h-full rounded-full bg-primary" style={{ width: `${percent}%` }}/></div> : <div className="mt-3 h-1.5 rounded-full bg-primary"/>}</div>;
}
