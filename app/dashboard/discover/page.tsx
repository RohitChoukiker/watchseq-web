"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { Icon } from "@/components/icons";
import { ApiError, apiFetch } from "@/lib/api";
import type {
  AgentConfirmRejected,
  AgentConfirmResponse,
  AgentProposal,
  AgentRun,
} from "@/lib/types";

type PageState = "input" | "researching" | "review" | "confirming" | "complete" | "error";

export default function DiscoverPage() {
  const [goal, setGoal] = useState("");
  const [state, setState] = useState<PageState>("input");
  const [run, setRun] = useState<AgentRun | null>(null);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [result, setResult] = useState<AgentConfirmResponse | null>(null);
  const [error, setError] = useState("");
  const [limitReached, setLimitReached] = useState(false);

  function reset() {
    setGoal("");
    setRun(null);
    setSelected(new Set());
    setResult(null);
    setError("");
    setLimitReached(false);
    setState("input");
  }

  async function research(event: FormEvent) {
    event.preventDefault();
    if (state === "researching" || !goal.trim()) return;
    setState("researching");
    setError("");
    setLimitReached(false);
    setRun(null);
    setResult(null);

    try {
      // The v1 endpoint is synchronous. When the backend supports SSE or
      // WebSockets, this static wait state can be replaced with real progress.
      const discovered = await apiFetch<AgentRun>("/agents/discover", {
        method: "POST",
        body: JSON.stringify({ goal: goal.trim() }),
      });
      if (discovered.status === "failed") {
        throw new Error(discovered.error_message || "Something went wrong — try again");
      }
      setRun(discovered);
      setSelected(new Set(discovered.proposals.map((_, index) => index)));
      setState("review");
    } catch (err) {
      const isPlanLimit = err instanceof ApiError && err.status === 402;
      setLimitReached(isPlanLimit);
      setError(
        isPlanLimit
          ? "You’ve used your AI research runs for this month."
          : err instanceof Error
            ? err.message
            : "Something went wrong — try again",
      );
      setState("error");
    }
  }

  function toggle(index: number) {
    setSelected(current => {
      const next = new Set(current);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  }

  async function confirm() {
    if (!run || selected.size === 0 || state === "confirming") return;
    setState("confirming");
    setError("");
    try {
      const confirmed = await apiFetch<AgentConfirmResponse>(`/agents/runs/${run.id}/confirm`, {
        method: "POST",
        body: JSON.stringify({ selected_indices: [...selected].sort((a, b) => a - b) }),
      });
      setResult(confirmed);
      setState("complete");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong — try again");
      setState("review");
    }
  }

  return <>
    <div>
      <p className="eyebrow">Discovery agent</p>
      <h1 className="display mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Describe what you want to track</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">Tell WatchSeq what you&apos;re keeping an eye on. It&apos;ll research the goal and suggest specific pages to monitor.</p>
    </div>

    <div className="mx-auto mt-8 max-w-4xl">
      {(state === "input" || state === "error") && (
        <GoalForm
          goal={goal}
          error={error}
          limitReached={limitReached}
          onGoalChange={setGoal}
          onSubmit={research}
        />
      )}

      {state === "researching" && <Researching goal={goal}/>}

      {(state === "review" || state === "confirming") && run && (
        <Review
          run={run}
          selected={selected}
          confirming={state === "confirming"}
          error={error}
          onToggle={toggle}
          onConfirm={confirm}
          onReset={reset}
        />
      )}

      {state === "complete" && result && (
        <Confirmation result={result} onReset={reset}/>
      )}
    </div>
  </>;
}

function GoalForm({
  goal,
  error,
  limitReached,
  onGoalChange,
  onSubmit,
}: {
  goal: string;
  error: string;
  limitReached: boolean;
  onGoalChange: (goal: string) => void;
  onSubmit: (event: FormEvent) => void;
}) {
  return <form onSubmit={onSubmit} className="card p-6 sm:p-8">
    <label className="block">
      <span className="mb-2 block text-sm font-medium">What should WatchSeq research?</span>
      <textarea
        className="input min-h-40 resize-none sm:min-h-48"
        required
        minLength={3}
        maxLength={1000}
        autoFocus
        placeholder="Track Acme Corp’s pricing and any new product announcements"
        value={goal}
        onChange={event => onGoalChange(event.target.value)}
      />
    </label>
    <p className="mt-3 text-xs leading-5 text-muted-foreground">Describe the outcome, company, product, or topic. The agent will find the pages worth watching.</p>
    {error && <div className="mt-5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive" role="alert">
      <p>{error}</p>
      {limitReached && <Link href="/dashboard/billing" className="mt-2 inline-flex font-semibold text-primary hover:text-accent">Upgrade to Pro for more <span aria-hidden="true">→</span></Link>}
    </div>}
    <button disabled={limitReached || goal.trim().length < 3} className="btn-primary mt-6 w-full sm:w-auto" type="submit">
      Research this <Icon name="arrow" className="size-4"/>
    </button>
  </form>;
}

function Researching({ goal }: { goal: string }) {
  return <section className="card flex min-h-[390px] flex-col items-center justify-center px-6 py-16 text-center" aria-live="polite" aria-busy="true">
    <span className="relative flex size-16 items-center justify-center">
      <span className="absolute inset-0 animate-pulse rounded-2xl border border-primary/30 bg-primary/10"/>
      <Icon name="spark" className="relative size-7 text-primary"/>
    </span>
    <h2 className="display mt-6 text-2xl font-semibold">Researching your goal</h2>
    <p className="mt-3 max-w-md leading-7 text-muted-foreground">This can take up to 30 seconds. You can leave the research to WatchSeq.</p>
    <p className="mt-6 max-w-lg truncate rounded-full border border-border bg-black/40 px-4 py-2 text-xs text-muted-foreground" title={goal}>{goal}</p>
  </section>;
}

function Review({
  run,
  selected,
  confirming,
  error,
  onToggle,
  onConfirm,
  onReset,
}: {
  run: AgentRun;
  selected: Set<number>;
  confirming: boolean;
  error: string;
  onToggle: (index: number) => void;
  onConfirm: () => void;
  onReset: () => void;
}) {
  const count = selected.size;
  return <section>
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="eyebrow">Research complete</p>
        <h2 className="display mt-2 text-2xl font-semibold">{run.proposals.length} {run.proposals.length === 1 ? "page" : "pages"} found</h2>
        <p className="mt-2 text-sm text-muted-foreground">Review and confirm which to track.</p>
      </div>
      <button type="button" onClick={onReset} disabled={confirming} className="self-start text-sm font-medium text-muted-foreground hover:text-primary sm:self-auto">Start over</button>
    </div>

    {error && <div className="mt-5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive" role="alert">{error}</div>}

    {run.proposals.length > 0 ? <div className="mt-6 grid gap-4">
      {run.proposals.map((proposal, index) => (
        <ProposalCard
          key={`${proposal.url}-${index}`}
          proposal={proposal}
          index={index}
          checked={selected.has(index)}
          disabled={confirming}
          onToggle={() => onToggle(index)}
        />
      ))}
    </div> : <div className="card mt-6 px-6 py-12 text-center">
      <span className="icon-box mx-auto !size-14 !rounded-2xl"><Icon name="spark" className="size-6"/></span>
      <h3 className="display mt-5 text-xl font-semibold">No pages found this time</h3>
      <p className="mt-2 text-sm text-muted-foreground">Try a more specific goal, company, or product name.</p>
    </div>}

    <div className="sticky bottom-24 mt-6 flex flex-col-reverse gap-3 rounded-2xl border border-border bg-black/90 p-4 shadow-2xl backdrop-blur-xl sm:bottom-5 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-center text-sm text-muted-foreground sm:text-left">{count} of {run.proposals.length} selected</p>
      <button disabled={count === 0 || confirming} onClick={onConfirm} className="btn-primary" type="button">
        {confirming ? "Creating monitors…" : `Create ${count} selected ${count === 1 ? "monitor" : "monitors"}`}
        {!confirming && <Icon name="arrow" className="size-4"/>}
      </button>
    </div>
  </section>;
}

function ProposalCard({
  proposal,
  index,
  checked,
  disabled,
  onToggle,
}: {
  proposal: AgentProposal;
  index: number;
  checked: boolean;
  disabled: boolean;
  onToggle: () => void;
}) {
  const readableUrl = (() => {
    try {
      const url = new URL(proposal.url);
      return `${url.hostname}${url.pathname === "/" ? "" : url.pathname}`;
    } catch {
      return proposal.url;
    }
  })();

  return <label className={`card block cursor-pointer p-5 transition-colors sm:p-6 ${checked ? "border-primary/35 bg-primary/[.045]" : "hover:border-primary/20"} ${disabled ? "cursor-not-allowed opacity-60" : ""}`}>
    <div className="flex items-start gap-4">
      <input
        className="mt-1 size-4 shrink-0 accent-primary"
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={onToggle}
        aria-label={`Select proposal ${index + 1}`}
      />
      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 items-center gap-3">
          <span className="icon-box !size-9"><Icon name="eye" className="size-4"/></span>
          <a
            href={proposal.url}
            target="_blank"
            rel="noreferrer"
            title={proposal.url}
            className="min-w-0 truncate text-sm font-medium text-primary hover:text-accent"
            onClick={event => event.stopPropagation()}
          >
            {readableUrl}
          </a>
        </div>
        <h3 className="display mt-5 text-lg font-semibold">{proposal.target_description}</h3>
        <dl className="mt-4 grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Alert condition</dt>
            <dd className="mt-1.5 text-sm leading-6">{proposal.condition || "Any meaningful change"}</dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Why this page</dt>
            <dd className="mt-1.5 text-sm leading-6 text-muted-foreground">{proposal.reasoning}</dd>
          </div>
        </dl>
      </div>
    </div>
  </label>;
}

function Confirmation({ result, onReset }: { result: AgentConfirmResponse; onReset: () => void }) {
  const planRejected = result.rejected.filter(item => item.status_code === 402);
  const otherRejected = result.rejected.filter(item => item.status_code !== 402);
  const planLimit = monitorLimitFrom(planRejected);

  return <section className="card px-6 py-12 text-center sm:px-10 sm:py-16">
    <span className="icon-box mx-auto !size-16 !rounded-2xl"><Icon name="check" className="size-7"/></span>
    <h2 className="display mt-6 text-3xl font-semibold">{result.created.length} {result.created.length === 1 ? "monitor" : "monitors"} created.</h2>
    <p className="mt-3 text-muted-foreground">WatchSeq is now keeping an eye on {result.created.length === 1 ? "that page" : "those pages"} for you.</p>

    {planRejected.length > 0 && <div className="mx-auto mt-7 max-w-xl rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-4 text-sm text-destructive" role="alert">
      <p>{planRejected.length} more couldn&apos;t be created — your Free plan{planLimit ? ` allows ${planLimit} monitors total` : " monitor limit was reached"}. Upgrade to Pro to add {planRejected.length === 1 ? "it" : "them"}.</p>
      <Link href="/dashboard/billing" className="mt-2 inline-flex font-semibold text-primary hover:text-accent">Upgrade to Pro <span aria-hidden="true">→</span></Link>
    </div>}

    {otherRejected.length > 0 && <RejectedList rejected={otherRejected}/>}

    <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
      <Link href="/dashboard" className="btn-primary">View your monitors <Icon name="arrow" className="size-4"/></Link>
      <button type="button" onClick={onReset} className="btn-secondary">Research another goal</button>
    </div>
  </section>;
}

function RejectedList({ rejected }: { rejected: AgentConfirmRejected[] }) {
  return <div className="mx-auto mt-5 max-w-xl rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-4 text-left text-sm text-destructive" role="alert">
    <p className="font-medium">{rejected.length} {rejected.length === 1 ? "monitor" : "monitors"} couldn&apos;t be created.</p>
    <ul className="mt-2 list-disc space-y-1 pl-5">
      {rejected.map(item => <li key={item.proposal_index}>{item.reason}</li>)}
    </ul>
  </div>;
}

function monitorLimitFrom(rejected: AgentConfirmRejected[]) {
  for (const item of rejected) {
    const match = item.reason.match(/limited to (\d+) monitors/i);
    if (match) return Number(match[1]);
  }
  return null;
}
