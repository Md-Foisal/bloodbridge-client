import Link from "next/link";
import { useId } from "react";
import { MARK_ARCH, MARK_ARCH_WIDTH, MARK_DECK, MARK_DECK_WIDTH, MARK_DROP, MARK_VIEWBOX } from "@/lib/logo-mark";
import { SITE_NAME } from "@/lib/site";
import { cn } from "@/lib/utils";

// the mark: a blood drop with a bridge cut out of it. the cut is a mask, so the page shows through on any background
export function LogoMark({ className }: { className?: string }) {
  const mask = `mark-${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox={`0 0 ${MARK_VIEWBOX} ${MARK_VIEWBOX}`} aria-hidden className={cn("size-7 shrink-0", className)}>
      <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width={MARK_VIEWBOX} height={MARK_VIEWBOX}>
        <rect width={MARK_VIEWBOX} height={MARK_VIEWBOX} fill="white" />
        <path d={MARK_ARCH} fill="none" stroke="black" strokeWidth={MARK_ARCH_WIDTH} />
        <path d={MARK_DECK} fill="none" stroke="black" strokeWidth={MARK_DECK_WIDTH} />
      </mask>
      <path d={MARK_DROP} mask={`url(#${mask})`} className="fill-primary" />
    </svg>
  );
}

export default function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label={`${SITE_NAME} home`}
      className={cn("flex items-center gap-2.5 text-[1.375rem] leading-none font-bold tracking-tight", className)}
    >
      <LogoMark />
      <span>{SITE_NAME}</span>
    </Link>
  );
}
