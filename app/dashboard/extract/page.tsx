"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { ApiError, apiFetch } from "@/lib/api";
import { Icon } from "@/components/icons";
import type { Usage } from "@/lib/types";

export default function ExtractPage() {
  const [url, setUrl] = useState("");
  const [instruction, setInstruction] = useState("");
  const [result, setResult] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [usage, setUsage] = useState<Usage | null>(null);
  const [usageError, setUsageError] = useState("");

  const loadUsage = useCallback(async () => {
    try {
      setUsage(await apiFetch<Usage>("/usage"));
      setUsageError("");
    } catch (err) {
      setUsageError(err instanceof Error ? err.message : "Could not load extraction usage");
    }
  }, []);
  useEffect(() => { loadUsage(); }, [loadUsage]);

  const extractionLimitReached = Boolean(
    usage &&
    usage.extraction_limit !== null &&
    usage.extractions_used_this_month >= usage.extraction_limit
  );

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (extractionLimitReached) return;
    setBusy(true); setError(""); setResult(null);
    try {
      setResult(await apiFetch("/extract", { method: "POST", body: JSON.stringify({ url, instruction }) }));
      setUsage(current => current ? {
        ...current,
        extractions_used_this_month: current.extractions_used_this_month + 1,
      } : current);
    }
    catch (err) {
      if (err instanceof ApiError && err.status === 402) {
        setUsage(current => current && current.extraction_limit !== null ? {
          ...current,
          extractions_used_this_month: current.extraction_limit,
        } : current);
        setError("You’ve used all free extractions for this month.");
      } else {
        setError(err instanceof Error ? err.message : "Extraction failed");
      }
    }
    finally { setBusy(false); }
  }
  const formatted = result === null ? "" : JSON.stringify(result, null, 2);
  async function copy() { await navigator.clipboard.writeText(formatted); setCopied(true); setTimeout(() => setCopied(false), 1500); }
  return <>
    <div><p className="eyebrow">One-off tool</p><h1 className="display mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Extract a page</h1><p className="mt-2 max-w-2xl text-muted-foreground">Turn a public webpage into structured data without creating a recurring monitor.</p>{usage && <p className="mt-3 inline-flex rounded-full border border-border bg-white/[.025] px-3 py-1.5 font-mono text-xs text-muted-foreground">{usage.extraction_limit === null ? <><span className="text-white">{usage.extractions_used_this_month}</span>&nbsp;extractions this month ·&nbsp;<span className="text-primary">unlimited</span></> : <><span className="text-white">{usage.extractions_used_this_month} / {usage.extraction_limit}</span>&nbsp;extractions this month</>}</p>}</div>
    {usageError && <p className="mt-6 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive" role="alert">{usageError}</p>}
    <div className="mt-8 grid gap-6 lg:grid-cols-[.8fr_1.2fr]">
      <form onSubmit={submit} className="card h-fit p-6 sm:p-7"><label className="block"><span className="mb-2 block text-sm font-medium">Page URL</span><input className="input" required type="url" placeholder="https://example.com/directory" value={url} onChange={e => setUrl(e.target.value)}/></label><label className="mt-5 block"><span className="mb-2 block text-sm font-medium">What data do you need?</span><textarea className="input min-h-36 resize-none" required placeholder="Extract every product name, current price, and availability as a JSON array" value={instruction} onChange={e => setInstruction(e.target.value)}/></label><div className="mt-4 rounded-xl border border-primary/15 bg-primary/[.045] px-4 py-3 text-xs leading-5 text-muted-foreground"><span className="text-primary">Server-side fetch:</span> the backend fetches this public URL, so no browser extension is needed.</div>{(extractionLimitReached || error) && <div className="mt-4 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive" role="alert"><p>{extractionLimitReached ? "You’ve used all free extractions for this month." : error}</p>{extractionLimitReached && <Link href="/dashboard/billing" className="mt-2 inline-flex font-semibold text-primary hover:text-accent">Upgrade to Pro for unlimited extractions <span aria-hidden="true">→</span></Link>}</div>}<button disabled={busy || extractionLimitReached} className="btn-primary mt-6 w-full" type="submit">{busy ? "Reading the page…" : extractionLimitReached ? "Monthly limit reached" : "Extract data"} {!busy && !extractionLimitReached && <Icon name="spark" className="size-4"/>}</button></form>
      <section className="card min-h-[500px] overflow-hidden"><div className="flex items-center justify-between border-b border-border px-5 py-4"><div><p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Result</p><p className="mt-1 text-xs text-muted-foreground">{result ? "Valid JSON response" : "Your structured data will appear here"}</p></div>{result !== null && <button onClick={copy} className="rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground hover:text-primary">{copied ? "Copied" : "Copy JSON"}</button>}</div>{busy ? <div className="flex min-h-[430px] flex-col items-center justify-center"><div className="size-8 animate-spin rounded-full border-2 border-border border-t-primary"/><p className="mt-4 text-sm text-muted-foreground">Fetching and understanding the page…</p></div> : result !== null ? <pre className="max-h-[650px] overflow-auto p-5 font-mono text-sm leading-6 text-[#d7d7da]">{formatted}</pre> : <div className="flex min-h-[430px] flex-col items-center justify-center px-6 text-center"><span className="icon-box !size-14 !rounded-2xl"><Icon name="code" className="size-6"/></span><p className="display mt-5 text-lg font-semibold">Ready for a URL</p><p className="mt-2 max-w-xs text-sm leading-6 text-muted-foreground">Describe the structure you want. WatchSeq will do the page reading.</p></div>}</section>
    </div>
  </>;
}
