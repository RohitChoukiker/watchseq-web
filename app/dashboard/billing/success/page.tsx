"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import type { BillingStatus } from "@/lib/types";
import { Icon } from "@/components/icons";
import { useAuth } from "@/components/auth-provider";
import { notifyExtensionOfBillingUpdate } from "@/lib/extension-auth";

export default function BillingSuccessPage() {
  const [state, setState] = useState<"checking" | "success" | "timeout" | "error">("checking");
  const [message, setMessage] = useState("");
  const { reloadUser } = useAuth();
  useEffect(() => {
    let cancelled = false;
    const started = Date.now();
    async function poll() {
      try {
        const status = await apiFetch<BillingStatus>("/billing/status");
        if (cancelled) return;
        if (status.plan?.toLowerCase() === "pro") {
          await reloadUser().catch(() => undefined);
          notifyExtensionOfBillingUpdate();
          setState("success"); return;
        }
        if (Date.now() - started >= 30_000) { setState("timeout"); return; }
        window.setTimeout(poll, 2000);
      } catch (err) {
        if (!cancelled) { setMessage(err instanceof Error ? err.message : "Could not verify payment"); setState("error"); }
      }
    }
    poll();
    return () => { cancelled = true; };
  }, [reloadUser]);
  return <div className="mx-auto flex min-h-[70vh] max-w-xl items-center justify-center"><div className="card w-full p-8 text-center sm:p-12">
    {state === "checking" && <><div className="mx-auto size-11 animate-spin rounded-full border-2 border-border border-t-primary"/><p className="eyebrow mt-7">Verifying payment</p><h1 className="display mt-3 text-3xl font-semibold">Almost there</h1><p className="mt-4 leading-7 text-muted-foreground">Razorpay is confirming the payment with WatchSeq. This usually takes only a few seconds.</p></>}
    {state === "success" && <><span className="icon-box mx-auto !size-16 !rounded-full"><Icon name="check" className="size-8"/></span><p className="eyebrow mt-7">Payment confirmed</p><h1 className="display mt-3 text-3xl font-semibold">Welcome to Pro</h1><p className="mt-4 leading-7 text-muted-foreground">Your account now has faster checks, 25 monitors, unlimited extraction, and exports.</p><Link href="/dashboard" className="btn-primary mt-7">Go to your monitors <Icon name="arrow" className="size-4"/></Link></>}
    {state === "timeout" && <><span className="icon-box mx-auto !size-16 !rounded-full"><Icon name="refresh" className="size-7"/></span><p className="eyebrow mt-7">Still processing</p><h1 className="display mt-3 text-3xl font-semibold">Your payment is being confirmed</h1><p className="mt-4 leading-7 text-muted-foreground">The webhook is taking longer than usual. You won&apos;t be charged twice. Check your billing page again in a moment.</p><Link href="/dashboard/billing" className="btn-primary mt-7">Check plan status</Link></>}
    {state === "error" && <><span className="mx-auto flex size-16 items-center justify-center rounded-full border border-destructive/30 bg-destructive/10 text-2xl text-destructive">!</span><p className="eyebrow mt-7 !text-destructive">Verification issue</p><h1 className="display mt-3 text-3xl font-semibold">We couldn&apos;t check your plan</h1><p className="mt-4 leading-7 text-muted-foreground">{message}</p><Link href="/dashboard/billing" className="btn-secondary mt-7">Return to billing</Link></>}
  </div></div>;
}
