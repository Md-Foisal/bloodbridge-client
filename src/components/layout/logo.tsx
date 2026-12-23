import Link from "next/link";
import { useId } from "react";
import { MARK_BOX, MARK_CUTS, MARK_DROP, MARK_H } from "@/lib/logo-mark";
import { SITE_NAME } from "@/lib/site";
import { cn } from "@/lib/utils";

// the mark: a blood drop with a suspension bridge cut out of it. the cut is a mask, so the page shows through on any background
export function LogoMark({ className }: { className?: string }) {
  const mask = `mark-${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox={MARK_BOX} aria-hidden className={cn("size-7 shrink-0", className)}>
      <mask id={mask} maskUnits="userSpaceOnUse" x="-2" y="0" width={MARK_H} height={MARK_H}>
        <rect x="-2" width={MARK_H} height={MARK_H} fill="white" />
        {MARK_CUTS.map((cut) => (
          <path key={cut.d} d={cut.d} fill="none" stroke="black" strokeWidth={cut.width} strokeLinecap="round" />
        ))}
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
