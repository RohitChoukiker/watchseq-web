"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import type { Monitor, Usage } from "@/lib/types";
import { Icon } from "@/components/icons";

export default function MonitorsPage() {
  const [monitors, setMonitors] = useState<Monitor[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [url, setUrl] = useState("");
  const [instruction, setInstruction] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [usage, setUsage] = useState<Usage | null>(null);

  const load = useCallback(async () => {
    setError("");
    const [monitorsResult, usageResult] = await Promise.allSettled([
      apiFetch<Monitor[] | { monitors: Monitor[] }>("/monitors"),
      apiFetch<Usage>("/usage"),
    ]);
    if (monitorsResult.status === "fulfilled") {
      const data = monitorsResult.value;
      setMonitors(Array.isArray(data) ? data : data.monitors || []);
    } else {
      setError(monitorsResult.reason instanceof Error ? monitorsResult.reason.message : "Could not load monitors");
    }
    if (usageResult.status === "fulfilled") {
      setUsage(usageResult.value);
    } else if (monitorsResult.status === "fulfilled") {
      setError(usageResult.reason instanceof Error ? usageResult.reason.message : "Could not load usage");
    }
    setLoading(false);
  }, []);
  useEffect(() => { load(); }, [load]);

  async function create(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      await apiFetch<Monitor>("/monitors", {
        method: "POST",
        body: JSON.stringify({ url, target_description: instruction }),
      });
      setUrl(""); setInstruction(""); setShowCreate(false); await load();
    } catch (err) { setError(err instanceof Error ? err.message : "Could not create monitor"); }
    finally { setBusy(false); }
  }

  async function toggle(monitor: Monitor) {
    const enabled = monitor.status ? monitor.status === "active" : (monitor.enabled ?? monitor.is_active ?? true);
    const nextStatus = enabled ? "paused" : "active";
    const previous = monitors;
    setMonitors(current => current.map(item => item.id === monitor.id ? { ...item, status: nextStatus } : item));
    try { await apiFetch(`/monitors/${monitor.id}`, { method: "PATCH", body: JSON.stringify({ status: nextStatus }) }); }
    catch (err) {
      setMonitors(previous);
      setError(err instanceof Error ? err.message : "Could not update monitor");
    }
  }

  async function remove(monitor: Monitor) {
    if (!window.confirm(`Delete “${monitor.name || monitor.title || monitor.url}”?`)) return;
    const previous = monitors; setMonitors(current => current.filter(item => item.id !== monitor.id));
    try {
      await apiFetch(`/monitors/${monitor.id}`, { method: "DELETE" });
      await load();
    }
    catch (err) { setMonitors(previous); setError(err instanceof Error ? err.message : "Could not delete monitor"); }
  }

  return <>
    <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"><div><p className="eyebrow">Your watchlist</p><h1 className="display mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Monitors</h1><p className="mt-2 text-muted-foreground">The things WatchSeq is keeping an eye on for you.</p>{usage && <p className="mt-3 inline-flex rounded-full border border-border bg-white/[.025] px-3 py-1.5 font-mono text-xs text-muted-foreground"><span className="text-white">{usage.monitor_count} / {usage.monitor_limit}</span>&nbsp;monitors ·&nbsp;<span className="text-primary">{usage.plan} plan</span></p>}</div><button className="btn-primary" onClick={() => setShowCreate(true)}><Icon name="plus" className="size-4"/>New monitor</button></div>
    {error && <div className="mt-6 flex items-start justify-between rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive" role="alert"><span>{error}</span><button onClick={() => setError("")}>×</button></div>}
    <section className="mt-8">
      {loading ? <MonitorSkeleton/> : monitors.length === 0 ? <EmptyState onCreate={() => setShowCreate(true)}/> :
        <div className="grid gap-4 xl:grid-cols-2">{monitors.map(monitor => <MonitorCard key={monitor.id} monitor={monitor} onToggle={() => toggle(monitor)} onDelete={() => remove(monitor)}/>)}</div>}
    </section>
    {showCreate && <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={e => { if (e.target === e.currentTarget) setShowCreate(false); }}>
      <form onSubmit={create} className="w-full max-w-xl rounded-t-3xl border border-border bg-card p-6 shadow-2xl sm:rounded-3xl sm:p-8">
        <div className="flex items-start justify-between"><div><p className="eyebrow">New monitor</p><h2 className="display mt-2 text-2xl font-semibold">What should we watch?</h2></div><button type="button" onClick={() => setShowCreate(false)} className="flex size-9 items-center justify-center rounded-full border border-border text-muted-foreground hover:text-white"><Icon name="close" className="size-4"/></button></div>
        <label className="mt-7 block"><span className="mb-2 block text-sm font-medium">Page URL</span><input className="input" required type="url" placeholder="https://example.com/product" value={url} onChange={e => setUrl(e.target.value)}/></label>
        <label className="mt-5 block"><span className="mb-2 block text-sm font-medium">What should WatchSeq look for?</span><textarea className="input min-h-32 resize-none" required placeholder="Alert me if the price drops below $50" value={instruction} onChange={e => setInstruction(e.target.value)}/></label>
        <p className="mt-3 text-xs leading-5 text-muted-foreground">We&apos;ll resolve the right content and show you what we found.</p>
        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end"><button type="button" className="btn-secondary" onClick={() => setShowCreate(false)}>Cancel</button><button disabled={busy} className="btn-primary" type="submit">{busy ? "Creating…" : "Create monitor"} {!busy && <Icon name="arrow" className="size-4"/>}</button></div>
      </form>
    </div>}
  </>;
}

function MonitorCard({ monitor, onToggle, onDelete }: { monitor: Monitor; onToggle: () => void; onDelete: () => void }) {
  const active = monitor.status ? monitor.status === "active" : (monitor.enabled ?? monitor.is_active ?? true);
  const status = monitor.status || (active ? "watching" : "paused");
  const host = (() => { try { return new URL(monitor.url).hostname; } catch { return monitor.url; } })();
  return <article className="card group p-5 hover:border-primary/35 sm:p-6"><div className="flex items-start gap-4"><span className="icon-box mt-0.5"><Icon name="eye"/></span><div className="min-w-0 flex-1"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><h2 className="display truncate text-lg font-semibold">{monitor.name || monitor.title || host}</h2><a href={monitor.url} target="_blank" rel="noreferrer" className="mt-1 block truncate text-xs text-muted-foreground hover:text-primary">{host}</a></div><span className={`shrink-0 rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider ${active ? "border-primary/25 bg-primary/10 text-primary" : "border-border text-muted-foreground"}`}>{status}</span></div><p className="mt-5 rounded-xl border border-border bg-black/40 px-4 py-3 text-sm leading-6 text-muted-foreground">{monitor.target_description || monitor.instruction}</p>{monitor.last_change_summary && <p className="mt-4 text-sm leading-6"><span className="text-primary">Latest:</span> {monitor.last_change_summary}</p>}<div className="mt-5 flex items-center justify-between border-t border-border pt-4"><p className="text-xs text-muted-foreground">{monitor.last_checked_at ? `Checked ${relativeTime(monitor.last_checked_at)}` : "Waiting for first check"}</p><div className="flex items-center gap-2"><button onClick={onToggle} className="rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground hover:border-primary/40 hover:text-primary">{active ? "Pause" : "Resume"}</button><button onClick={onDelete} className="flex size-8 items-center justify-center rounded-full border border-border text-muted-foreground hover:border-destructive/40 hover:text-destructive" aria-label="Delete monitor"><Icon name="trash" className="size-3.5"/></button></div></div></div></div></article>;
}

function EmptyState({ onCreate }: { onCreate: () => void }) {
  return <div className="card flex min-h-[420px] flex-col items-center justify-center px-6 py-16 text-center"><span className="icon-box !size-16 !rounded-2xl"><Icon name="eye" className="size-7"/></span><h2 className="display mt-6 text-2xl font-semibold">Nothing to watch yet</h2><p className="mt-3 max-w-md leading-7 text-muted-foreground">Create your first monitor in plain English. You&apos;ll only hear from it when something meaningful changes.</p><button className="btn-primary mt-7" onClick={onCreate}><Icon name="plus" className="size-4"/>Create your first monitor</button></div>;
}
function MonitorSkeleton() { return <div className="grid gap-4 xl:grid-cols-2">{[1,2,3,4].map(n => <div key={n} className="card h-64 animate-pulse bg-white/[.025]"/>)}</div>; }
function relativeTime(value: string) { const seconds = Math.floor((Date.now() - new Date(value).getTime()) / 1000); if (seconds < 60) return "just now"; if (seconds < 3600) return `${Math.floor(seconds/60)}m ago`; if (seconds < 86400) return `${Math.floor(seconds/3600)}h ago`; return `${Math.floor(seconds/86400)}d ago`; }
