import Link from "next/link";
import { MarketingHeader } from "@/components/marketing-header";
import { Footer } from "@/components/footer";
import { Icon } from "@/components/icons";
import { AccountDeletedNotice } from "@/components/account-deleted-notice";

const features = [
  ["cursor", "Element picker", "click any element on a page, no CSS selectors needed"],
  ["brain", "Natural-language monitor creation", "“alert me if the price drops below $50” and it figures out the rest"],
  ["code", "Semantic diff engine", "embedding-based comparison filters out noise before it ever reaches you"],
  ["spark", "AI change summary", "one plain sentence on what changed and why it matters"],
  ["refresh", "Survives redesigns", "natural-language target description gets re-resolved automatically if a selector breaks"],
  ["file", "One-click page-to-JSON extraction", "turn any page into structured data without setting up a recurring monitor"],
  ["server", "Runs server-side", "checks keep running even when your browser is closed"],
  ["bell", "Browser + email notifications", "with a thumbs up/down feedback loop that keeps alerts relevant over time"],
];

const steps = [
  ["01", "Pick or describe", "click an element, or just type what you want tracked"],
  ["02", "Confirm", "AI shows you what it found before saving anything"],
  ["03", "It watches", "scheduled checks run on our servers, not your laptop"],
  ["04", "Get notified", "only when the change is real and meaningful"],
];

const faqs = [
  ["How is this different from Visualping or Distill?", "They diff raw text or DOM and fire on every pixel-level change. WatchSeq uses AI to understand whether a change is actually meaningful before alerting you."],
  ["Does it work on JavaScript-heavy pages?", "Yes — checks run through a headless browser server-side, so dynamically rendered content is captured correctly."],
  ["What happens if a site blocks the checker?", "The monitor is marked “broken” and you’re notified. WatchSeq respects robots.txt and doesn’t attempt to evade anti-bot protection."],
  ["Is it free?", "Yes, a free tier is available with 3 monitors and hourly checks. Pro unlocks more monitors, faster checks, unlimited extraction, and export."],
  ["Which browsers are supported?", "Chrome at launch. The web dashboard works in all modern browsers."],
];

export default function Home() {
  return <>
    <MarketingHeader />
    <AccountDeletedNotice />
    <main className="relative overflow-x-clip pt-24">
      <div className="grid-mask pointer-events-none absolute inset-x-0 top-0 -z-20 h-[52rem]"/>
      <div className="pointer-events-none absolute left-1/2 top-0 -z-10 size-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-[140px]"/>
      <section className="flex min-h-[calc(100dvh-6rem)] items-center py-16 sm:py-20">
        <div className="shell text-center">
          <p className="eyebrow">Now available · Browser extension + web app</p>
          <h1 className="display mx-auto mt-6 max-w-5xl text-[clamp(3.4rem,11vw,7rem)] font-semibold leading-[.92] tracking-[-.055em]">WatchSeq <span className="text-gradient">AI</span></h1>
          <p className="mx-auto mt-7 max-w-3xl text-pretty text-lg leading-8 text-muted-foreground sm:text-xl sm:leading-9">Tell it what to watch, in plain English. It watches. It only bugs you when it actually matters.</p>
          <div className="mx-auto mt-9 flex max-w-sm flex-col gap-3 sm:max-w-none sm:flex-row sm:justify-center sm:gap-4"><Link href="/signup" className="btn-primary">Sign up free <Icon name="arrow" className="size-4"/></Link><Link href="/login" className="btn-secondary">Log in</Link></div>
          <p className="mt-4 text-sm text-muted-foreground">Free tier available · No credit card required</p>
          <div className="mx-auto mt-16 max-w-4xl rounded-3xl border border-primary/25 bg-primary/[.045] p-3 shadow-[0_35px_120px_-60px_rgba(212,162,76,.75)] sm:p-5">
            <div className="card overflow-hidden text-left">
              <div className="flex items-center gap-2 border-b border-border px-5 py-4"><span className="size-2 rounded-full bg-[#ff5f57]"/><span className="size-2 rounded-full bg-[#febc2e]"/><span className="size-2 rounded-full bg-[#28c840]"/><span className="ml-3 truncate rounded-lg bg-white/[.04] px-4 py-1.5 font-mono text-xs text-muted-foreground">store.example.com/product</span></div>
              <div className="grid gap-6 p-6 sm:grid-cols-[1fr_auto] sm:items-end sm:p-8"><div><p className="eyebrow !text-[10px]">Monitoring instruction</p><p className="display mt-3 text-xl font-medium sm:text-2xl">Alert me when the price drops below $50</p><div className="mt-5 flex items-center gap-3 text-sm text-muted-foreground"><span className="size-2 rounded-full bg-primary shadow-[0_0_14px_#d4a24c]"/>Watching quietly · every 5 min</div></div><span className="rounded-full border border-primary/25 bg-primary/10 px-4 py-2 font-mono text-xs text-primary">Target confirmed</span></div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-alt"><div className="shell"><div className="max-w-3xl"><p className="eyebrow">The problem</p><h2 className="display mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Existing trackers alert you on everything — and understand nothing.</h2><p className="mt-5 text-lg leading-8 text-muted-foreground">Tools like Visualping and Distill diff raw text or DOM markup, so they fire false alerts when an ad rotates, a &apos;last viewed&apos; timestamp updates, or a page redesign shifts a selector by one pixel. None of them understand why a change matters — you get a wall of noise instead of an answer.</p></div></div></section>

      <section id="features" className="section sm:py-32"><div className="shell"><div className="max-w-2xl"><p className="eyebrow">Key features</p><h2 className="display mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Describe what to track. Skip the selectors.</h2></div><div className="mt-10 grid gap-4 md:grid-cols-2">{features.map(([icon, title, body]) => <article key={title} className="card flex gap-4 p-5 hover:border-primary/50"><span className="icon-box"><Icon name={icon}/></span><p className="pt-1 leading-7 text-muted-foreground"><strong className="font-medium text-white">{title}</strong> — {body}</p></article>)}</div></div></section>

      <section id="how" className="section section-alt"><div className="shell"><div className="max-w-2xl"><p className="eyebrow">How it works</p><h2 className="display mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">From idea to a useful alert.</h2></div><ol className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">{steps.map(([num, title, body]) => <li key={num} className="bg-background p-6 hover:bg-card"><span className="font-mono text-xs text-primary">{num}</span><h3 className="display mt-5 text-lg font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{body}</p></li>)}</ol></div></section>

      <section className="section sm:py-32"><div className="shell max-w-4xl"><div className="rounded-3xl border border-primary/25 bg-primary/[.06] p-8 sm:p-12"><span className="icon-box !size-12 !rounded-2xl"><Icon name="shield" className="size-6"/></span><p className="eyebrow mt-7">Privacy</p><h2 className="display mt-4 text-3xl font-semibold sm:text-4xl">We only look at what you ask us to.</h2><p className="mt-5 max-w-3xl text-lg leading-8 text-muted-foreground">WatchSeq only fetches and processes pages you&apos;ve explicitly asked it to monitor. It never logs into your authenticated sessions or gated dashboards. Only the minimum text needed for comparison is stored — not full-page screenshots or full HTML.</p></div></div></section>

      <section id="pricing" className="section section-alt"><div className="shell"><div className="max-w-2xl"><p className="eyebrow">Pricing</p><h2 className="display mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Free to start. Upgrade when it earns it.</h2></div><div className="mt-10 grid gap-4 md:grid-cols-2"><PricingCard name="Free" price="$0" features={["3 monitors", "Checks every 60 min", "5 extractions/month"]}/><PricingCard name="Pro" price="$12" suffix="/mo" note="or $9/mo billed annually" featured features={["25 monitors", "Checks every 5 min", "Unlimited extraction", "CSV/JSON export"]}/></div><p className="mt-5 text-sm text-muted-foreground">The exact billing currency and amount are shown before you confirm checkout.</p></div></section>

      <section id="faq" className="section sm:py-32"><div className="shell max-w-4xl"><div className="max-w-2xl"><p className="eyebrow">FAQ</p><h2 className="display mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Questions about WatchSeq AI</h2></div><div className="card mt-10 divide-y divide-border px-6">{faqs.map(([q, a]) => <details key={q} className="group py-5"><summary className="cursor-pointer list-none pr-8 font-semibold focus:text-primary">{q}<span className="float-right text-xl text-primary transition-transform group-open:rotate-45">+</span></summary><p className="mt-3 max-w-2xl leading-7 text-muted-foreground">{a}</p></details>)}</div></div></section>

      <section className="px-4 pb-28 sm:px-6 sm:pb-32"><div className="mx-auto max-w-5xl rounded-3xl border border-primary/25 bg-primary/[.07] px-6 py-14 text-center sm:px-12"><p className="eyebrow">Start watching smarter</p><h2 className="display mt-4 text-3xl font-semibold sm:text-5xl">The web changes. You don&apos;t need to watch it happen.</h2><p className="mx-auto mt-4 max-w-2xl leading-7 text-muted-foreground">Create your first monitor in plain English. We&apos;ll take it from there.</p><Link href="/signup" className="btn-primary mt-8">Sign up free <Icon name="arrow" className="size-4"/></Link></div></section>
    </main>
    <Footer/>
  </>;
}

function PricingCard({ name, price, suffix, note, features: items, featured = false }: { name: string; price: string; suffix?: string; note?: string; features: string[]; featured?: boolean }) {
  return <article className={`rounded-2xl border p-7 sm:p-8 ${featured ? "border-primary/35 bg-primary/[.07]" : "border-border bg-card/60"}`}><p className={`font-mono text-xs uppercase tracking-[.18em] ${featured ? "text-primary" : "text-muted-foreground"}`}>{name}</p><p className="display mt-4 text-4xl font-semibold">{price}{suffix && <span className="text-base font-normal text-muted-foreground">{suffix}</span>}</p>{note && <p className="mt-2 text-sm text-muted-foreground">{note}</p>}<ul className="mt-7 space-y-4 text-muted-foreground">{items.map(item => <li key={item} className="flex gap-3"><Icon name="check" className="mt-1 size-4 shrink-0 text-primary"/>{item}</li>)}</ul>{featured && <Link href="/signup" className="btn-primary mt-8 w-full">Start with Pro <Icon name="arrow" className="size-4"/></Link>}</article>;
}
