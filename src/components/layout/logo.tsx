import Link from "next/link";
import { SITE_NAME } from "@/lib/site";
import { cn } from "@/lib/utils";

// the mark: three small dots and one red one, the nearest donor.
// it stands on its own, so the name next to it can be any short word
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 30 30" aria-hidden className={cn("size-7 shrink-0", className)}>
      <circle cx="6" cy="8" r="2.6" className="fill-dot" />
      <circle cx="23" cy="6" r="2.6" className="fill-dot" />
      <circle cx="24" cy="23" r="2.6" className="fill-dot" />
      <circle cx="13" cy="17" r="5.4" className="fill-primary" />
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
