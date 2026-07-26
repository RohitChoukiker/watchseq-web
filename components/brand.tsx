import Image from "next/image";
import Link from "next/link";

export function Brand({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="flex shrink-0 items-center gap-2" aria-label="SeqOrbit home">
      <Image src="/brand/icon-mark-light.svg" alt="" width={44} height={44} className="h-10 w-10 sm:h-11 sm:w-11" priority />
      <span className="text-lg font-bold tracking-tight sm:text-xl">Seq<span className="text-primary">Orbit</span></span>
    </Link>
  );
}
