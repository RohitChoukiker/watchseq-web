"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Brand } from "./brand";
import { Icon } from "./icons";

export function MarketingHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll(); window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const links = [["Features", "#features"], ["How it works", "#how"], ["Pricing", "#pricing"], ["FAQ", "#faq"]];
  return (
    <header className="fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-4">
      <nav className={`w-full max-w-7xl rounded-full border px-4 py-2.5 sm:px-5 ${scrolled || open ? "border-border bg-black/85 shadow-xl backdrop-blur-xl" : "border-transparent"}`}>
        <div className="flex items-center justify-between">
          <Brand />
          <ul className="hidden items-center gap-1 lg:flex">
            {links.map(([label, href]) => <li key={href}><Link className="block rounded-full px-3.5 py-2 text-sm text-muted-foreground hover:text-white" href={href}>{label}</Link></li>)}
          </ul>
          <div className="hidden items-center gap-3 lg:flex"><Link href="/login" className="px-3 py-2 text-sm text-muted-foreground hover:text-white">Log in</Link><Link href="/signup" className="btn-primary !min-h-10 !px-5 !py-2.5">Sign up free <Icon name="arrow" className="size-4"/></Link></div>
          <button className="flex size-10 items-center justify-center rounded-full border border-border lg:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu"><Icon name={open ? "close" : "menu"}/></button>
        </div>
        {open && <div className="mt-3 border-t border-border px-2 pb-3 pt-3 lg:hidden">{links.map(([label, href]) => <Link key={href} className="block rounded-xl px-3 py-3 text-sm text-muted-foreground hover:bg-white/5 hover:text-white" href={href} onClick={() => setOpen(false)}>{label}</Link>)}<div className="mt-2 grid grid-cols-2 gap-2"><Link href="/login" className="btn-secondary">Log in</Link><Link href="/signup" className="btn-primary">Sign up</Link></div></div>}
      </nav>
    </header>
  );
}
