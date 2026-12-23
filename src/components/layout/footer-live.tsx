"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowUp } from "lucide-react";
import { endpoints } from "@/lib/api";
import { DEFAULT_RANGE, formatCount } from "@/lib/band";

// "<n> donors ready · <m> open requests". it shares the stats band's query (same key), so the home page asks once.
// refreshed every minute while the tab is visible; nothing shows while it loads or if it fails
export function FooterLive() {
  const { data } = useQuery({
    queryKey: ["stats", "band", DEFAULT_RANGE],
    queryFn: async () => (await endpoints.statsBand(DEFAULT_RANGE)).data,
    staleTime: 30_000,
    refetchInterval: 60_000,
    refetchIntervalInBackground: false,
  });
  const ready = data?.donors.availableByGroup?.reduce((sum, g) => sum + g.count, 0);
  const open = data?.requests.byStatus?.pending;
  if (ready == null || open == null) return null;
  return (
    <p className="flex items-center gap-2 lg:justify-self-center" data-footer-live>
      <span aria-hidden className="size-2 shrink-0 rounded-full bg-success" />
      <span>
        {formatCount(ready)} {ready === 1 ? "donor" : "donors"} ready <span aria-hidden>·</span>{" "}
        <span className="whitespace-nowrap">
          {formatCount(open)} open {open === 1 ? "request" : "requests"}
        </span>
      </span>
    </p>
  );
}

// back to the top of the page; the focus goes to the logo, the first thing in the header.
// reduced motion: straight there
export function BackToTop() {
  return (
    <button
      type="button"
      onClick={() => {
        const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
        document.querySelector<HTMLElement>("header a[href='/']")?.focus({ preventScroll: true });
      }}
      className="group inline-flex items-center gap-1.5 justify-self-start rounded-full font-semibold text-foreground underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
    >
      Back to top
      <ArrowUp aria-hidden className="size-4 transition-transform duration-150 group-hover:-translate-y-0.5 motion-reduce:transition-none" />
    </button>
  );
}
