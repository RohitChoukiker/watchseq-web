import Link from "next/link";
import { Brand } from "./brand";

const cols = [
  ["Products", ["WatchSeq AI", "/"], ["ReplySeq", "https://www.seqorbit.com/products/replyseq"], ["All products", "https://www.seqorbit.com/products"]],
  ["Company", ["About", "https://www.seqorbit.com/about"], ["Team", "https://www.seqorbit.com/team"], ["Contact", "https://www.seqorbit.com/contact"]],
  ["Legal", ["Privacy policy", "/privacy"], ["Terms of use", "/terms"]],
];

export function Footer() {
  return <footer className="border-t border-border py-14"><div className="shell"><div className="grid gap-12 lg:grid-cols-[1.3fr_2fr]"><div><Brand/><p className="mt-5 max-w-sm text-sm leading-6 text-muted-foreground">Build in sequence. Scale in orbit.</p><p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">An AI product studio building practical tools for modern professionals.</p></div><div className="grid grid-cols-2 gap-8 sm:grid-cols-3">{cols.map(([title, ...links]) => <div key={title as string}><h3 className="display font-semibold">{title}</h3><ul className="mt-4 space-y-3">{links.map(([label, href]) => <li key={label}><Link href={href} className="text-sm text-muted-foreground hover:text-primary">{label}</Link></li>)}</ul></div>)}</div></div><div className="mt-12 flex flex-col gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between"><p>© 2026 SeqOrbit. All rights reserved.</p><div className="flex gap-5"><a href="https://www.linkedin.com/company/seqorbit" className="hover:text-primary">LinkedIn</a><a href="https://x.com/seqorbit" className="hover:text-primary">X / Twitter</a></div></div></div></footer>;
}
