"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Brand } from "./brand";
import { Icon } from "./icons";

const links = [
  ["Features", "#features"],
  ["How it works", "#how"],
  ["Pricing", "#pricing"],
  ["FAQ", "#faq"],
] as const;

export function MarketingHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 1024) setOpen(false);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <header ref={headerRef} className="fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3 sm:px-4 sm:pt-4">
      <nav
        aria-label="Main navigation"
        className={`relative w-full max-w-7xl rounded-full border px-3 py-2.5 transition-[background-color,border-color,box-shadow] duration-300 sm:px-5 ${
          scrolled || open ? "border-white/[.12] bg-black/90 shadow-[0_20px_70px_-28px_rgba(0,0,0,.95)] backdrop-blur-xl" : "border-transparent"
        }`}
      >
        <div className="flex items-center justify-between">
          <Brand />
          <ul className="hidden items-center gap-1 lg:flex">
            {links.map(([label, href]) => (
              <li key={href}>
                <Link className="block rounded-full px-3.5 py-2 text-sm text-muted-foreground hover:bg-white/[.05] hover:text-white" href={href}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="hidden items-center gap-3 lg:flex">
            <Link href="/login" className="px-3 py-2 text-sm text-muted-foreground hover:text-white">Log in</Link>
            <Link href="/signup" className="btn-primary !min-h-10 !px-5 !py-2.5">Sign up free <Icon name="arrow" className="size-4"/></Link>
          </div>
          <button
            type="button"
            className={`flex size-10 items-center justify-center rounded-full border transition-colors lg:hidden ${
              open ? "border-primary/35 bg-primary/10 text-primary" : "border-border text-white hover:border-primary/30 hover:bg-white/[.05]"
            }`}
            onClick={() => setOpen((current) => !current)}
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            aria-controls="mobile-navigation"
            aria-expanded={open}
          >
            <Icon name={open ? "close" : "menu"} className="size-[1.15rem]"/>
          </button>
        </div>

        <div
          id="mobile-navigation"
          aria-hidden={!open}
          className={`absolute inset-x-0 top-[calc(100%+.5rem)] overflow-hidden rounded-xl border border-white/[.12] bg-black/95 shadow-[0_24px_70px_-24px_rgba(0,0,0,.95)] backdrop-blur-xl transition-[max-height,opacity,transform,visibility] duration-300 ease-out lg:hidden ${
            open ? "visible max-h-[30rem] translate-y-0 opacity-100" : "invisible max-h-0 -translate-y-2 opacity-0"
          }`}
        >
          <div className="p-2">
            <div className="space-y-1">
              {links.map(([label, href]) => (
                <Link
                  key={href}
                  className="flex items-center justify-between rounded-xl px-3 py-3 text-sm text-muted-foreground hover:bg-white/[.055] hover:text-white"
                  href={href}
                  tabIndex={open ? 0 : -1}
                  onClick={() => setOpen(false)}
                >
                  {label}
                  <Icon name="arrow" className="size-4 text-white/25"/>
                </Link>
              ))}
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-white/[.09] pt-3">
              <Link href="/login" tabIndex={open ? 0 : -1} className="btn-secondary !min-h-11 !px-3" onClick={() => setOpen(false)}>Log in</Link>
              <Link href="/signup" tabIndex={open ? 0 : -1} className="btn-primary !min-h-11 !px-3" onClick={() => setOpen(false)}>
                Sign up <Icon name="arrow" className="size-4"/>
              </Link>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
