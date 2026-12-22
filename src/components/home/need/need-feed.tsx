"use client";

import { ArrowRight } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { NeedFeedItem } from "./use-need-data";

interface Props {
  items?: NeedFeedItem[];
  seeAllHref?: string;
  loading?: boolean;
  failed?: boolean;
  className?: string;
}

const row = "flex items-baseline gap-3 py-3";
const EASE = [0.22, 0.61, 0.36, 1] as const;

// the last few things that happened. a red dot is a new request, an ink ring is a donor stepping in.
// a line that is new on the minute's poll opens from the top (height and opacity) while the oldest one closes,
// so the list keeps its length. on a wide screen the list scrolls inside the card and fades out at the bottom
export default function NeedFeed({ items, seeAllHref, loading, failed, className }: Props) {
  const reduce = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  // is there more below, and can the list scroll at all
  const [more, setMore] = useState(false);
  const [scrolls, setScrolls] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const read = () => {
      setScrolls(el.scrollHeight > el.clientHeight + 1);
      setMore(el.scrollTop + el.clientHeight < el.scrollHeight - 4);
    };
    read();
    const watch = new ResizeObserver(read);
    watch.observe(el);
    if (el.firstElementChild) watch.observe(el.firstElementChild);
    el.addEventListener("scroll", read, { passive: true });
    return () => {
      watch.disconnect();
      el.removeEventListener("scroll", read);
    };
  }, [loading, items?.length]);

  const slide = { duration: reduce ? 0 : 0.42, ease: EASE };

  return (
    <div className={cn("flex flex-col rounded-xl border bg-card", className)}>
      <div className="flex items-baseline justify-between gap-3 px-5 pt-5 sm:px-6">
        <h3 className="heading-card">Just now</h3>
        <p className="text-sm text-muted-foreground">Shown without names</p>
      </div>

      {loading ? (
        <div className="mt-2 px-5 pb-5 sm:px-6" role="status" aria-busy="true" aria-label="Loading recent activity">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className={cn(row, "items-center", i && "border-t")}>
              <Skeleton className="size-2 rounded-full" />
              <Skeleton className="h-4 flex-1" />
              <Skeleton className="h-3 w-10" />
            </div>
          ))}
        </div>
      ) : items?.length ? (
        <div
          ref={box}
          data-more={more}
          // a list that scrolls must be reachable without a mouse
          {...(scrolls ? { tabIndex: 0, role: "group", "aria-label": "Recent activity" } : {})}
          className="need-feed mt-2 min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset sm:px-6"
        >
          <ol>
            <AnimatePresence initial={false}>
              {items.map((e) => {
                const request = e.type.startsWith("request");
                return (
                  <motion.li
                    key={e.id}
                    data-need-feed-item
                    // only a line that arrived on a refresh slides in; a reload or a first load just shows the list
                    initial={e.isNew && !reduce ? { height: 0, opacity: 0 } : false}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={slide}
                    className="reveal overflow-hidden [&:not(:first-child)]:border-t"
                  >
                    <div className={row}>
                      <span
                        aria-hidden
                        className={cn(
                          "size-2 shrink-0 -translate-y-px rounded-full",
                          request ? "bg-primary" : "border-[1.5px] border-foreground",
                        )}
                      />
                      <span className="min-w-0 flex-1 leading-snug">{e.text.replace(/-(?= )/, "−")}</span>
                      {e.ago && (
                        <time dateTime={e.at} className="shrink-0 text-sm text-muted-foreground">
                          {e.ago}
                        </time>
                      )}
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ol>
        </div>
      ) : (
        <div className="my-auto px-5 py-8 text-center sm:px-6">
          <p className="font-semibold">{failed ? "Recent activity is not loading right now" : "Quiet for the moment"}</p>
          <p className="mx-auto mt-1 max-w-xs text-sm text-muted-foreground">
            {failed ? "Please try again in a little while." : "New requests and donations show up here as they happen."}
          </p>
        </div>
      )}

      {seeAllHref && !loading && (
        <p className="border-t px-5 py-3 sm:px-6">
          <Link
            href={seeAllHref}
            className="group/all -mx-1 inline-flex items-center gap-1.5 rounded-md px-1 py-0.5 text-[0.9375rem] font-semibold underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
          >
            See all requests
            <ArrowRight aria-hidden className="size-4 transition-transform duration-150 group-hover/all:translate-x-px" />
          </Link>
        </p>
      )}
    </div>
  );
}
