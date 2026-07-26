import Link from "next/link";
import { Brand } from "./brand";
import { Footer } from "./footer";

export function LegalPage({ eyebrow, title, updated, children }: { eyebrow: string; title: string; updated: string; children: React.ReactNode }) {
  return <>
    <header className="border-b border-border"><nav className="shell flex h-20 items-center justify-between"><Brand/><Link href="/" className="btn-secondary !min-h-10 !px-4 !py-2">Back to WatchSeq</Link></nav></header>
    <main className="relative overflow-hidden py-16 sm:py-24">
      <div className="grid-mask pointer-events-none absolute inset-x-0 top-0 -z-20 h-[34rem] opacity-60"/>
      <div className="shell max-w-4xl">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="display mt-4 text-4xl font-semibold tracking-tight sm:text-6xl">{title}</h1>
        <p className="mt-4 text-sm text-muted-foreground">Last updated: {updated}</p>
        <div className="mt-8 rounded-2xl border border-primary/30 bg-primary/[.07] p-5 text-sm leading-6"><strong className="text-primary">Draft for legal review.</strong> This document reflects WatchSeq&apos;s current product and backend data flows, but qualified counsel must review it before SeqOrbit relies on it as a final legal policy.</div>
        <article className="legal-copy mt-12">{children}</article>
      </div>
    </main>
    <Footer/>
  </>;
}
