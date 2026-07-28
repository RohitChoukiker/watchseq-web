"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Brand } from "./brand";
import { Icon } from "./icons";
import { useAuth } from "./auth-provider";
import { EmailVerificationBanner } from "./email-verification-banner";

const nav = [
  ["/dashboard", "eye", "Monitors"],
  ["/dashboard/discover", "spark", "Discover"],
  ["/dashboard/extract", "extract", "Extract"],
  ["/dashboard/billing", "card", "Plan & billing"],
  ["/dashboard/account", "shield", "Account"],
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { user, logout } = useAuth();
  if (user && !user.email_verified) {
    return <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-black/85"><div className="mx-auto flex h-[72px] max-w-[90rem] items-center justify-between px-4 sm:px-6"><Brand href="/dashboard"/><div className="flex items-center gap-3"><span className="hidden max-w-48 truncate text-sm text-muted-foreground sm:block">{user.email}</span><button onClick={logout} className="flex size-9 items-center justify-center rounded-full border border-border text-muted-foreground hover:border-primary/40 hover:text-primary" aria-label="Log out"><Icon name="logout" className="size-4"/></button></div></div></header>
      <EmailVerificationBanner blocking />
    </div>;
  }
  return <div className="min-h-screen bg-background">
    <header className="sticky top-0 z-40 border-b border-border bg-black/85 backdrop-blur-xl"><div className="mx-auto flex h-[72px] max-w-[90rem] items-center justify-between px-4 sm:px-6"><Brand href="/dashboard"/><nav className="hidden items-center gap-1 md:flex">{nav.map(([href, icon, label]) => <Link key={href} href={href} className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm ${path === href ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-white/[.04] hover:text-white"}`}><Icon name={icon} className="size-4"/>{label}</Link>)}</nav><div className="flex items-center gap-3"><span className="hidden max-w-48 truncate text-sm text-muted-foreground sm:block">{user?.email}</span><span className="rounded-full border border-primary/25 bg-primary/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-primary">{user?.plan || "free"}</span><button onClick={logout} className="flex size-9 items-center justify-center rounded-full border border-border text-muted-foreground hover:border-primary/40 hover:text-primary" aria-label="Log out"><Icon name="logout" className="size-4"/></button></div></div></header>
    <div className="mx-auto max-w-[90rem] px-4 pb-24 pt-8 sm:px-6 md:pb-10">{children}</div>
    <nav className="fixed inset-x-3 bottom-3 z-40 grid grid-cols-5 rounded-2xl border border-border bg-black/90 p-2 shadow-2xl backdrop-blur-xl md:hidden">{nav.map(([href, icon, label]) => <Link key={href} href={href} className={`flex flex-col items-center gap-1 rounded-xl py-2 text-[10px] ${path === href ? "bg-primary/10 text-primary" : "text-muted-foreground"}`}><Icon name={icon} className="size-4"/>{label}</Link>)}</nav>
  </div>;
}
