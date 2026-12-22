"use client";

import { useEffect, useRef, useState } from "react";
import { Popover, PopoverAnchor, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import { COMPATIBILITY_NOTE } from "@/lib/compatibility";
import { cn } from "@/lib/utils";
import type { NeedCard } from "./use-need-data";

interface Props {
  card: Pick<NeedCard, "label" | "receiveFrom" | "readyFrom" | "receiveText" | "givesText">;
  // the card's own classes; the card is what the panel hangs from
  className?: string;
  // the top of the card: the group, the level and the counts. it becomes the button that opens the panel
  summary: React.ReactNode;
  // what sits under the button, outside of it: the action link
  children?: React.ReactNode;
}

// one group card with its "who can give" panel. a mouse opens it by resting on the card and a click keeps it open;
// a tap or Enter / Space toggles it; arriving with the keyboard shows it and leaving closes it; Esc or a click
// outside closes it. the panel holds nothing to press, so the focus never leaves the card
export default function CompatCard({ card, className, summary, children }: Props) {
  const [open, setOpen] = useState(false);
  // kept open by a click, a tap or the keyboard, so leaving with the mouse does not close it
  const pinned = useRef(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const later = (next: boolean, ms: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      if (next || !pinned.current) setOpen(next);
    }, ms);
  };
  const enter = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse") later(true, 140);
  };
  const leave = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse") later(false, 160);
  };

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        window.clearTimeout(timer.current);
        if (!next) pinned.current = false;
        setOpen(next);
      }}
    >
      <PopoverAnchor asChild>
        <div data-need-card data-state={open ? "open" : "closed"} onPointerEnter={enter} onPointerLeave={leave} className={className}>
          <PopoverTrigger
            onClick={(e) => {
              // the first click on a card opened by hover or focus keeps it; the next one closes it
              e.preventDefault();
              window.clearTimeout(timer.current);
              const next = !(open && pinned.current);
              pinned.current = next;
              setOpen(next);
            }}
            onFocus={(e) => {
              // only for the keyboard: a mouse or a finger goes through the click above
              if (e.currentTarget.matches(":focus-visible")) later(true, 0);
            }}
            className="-m-2 flex cursor-pointer flex-col rounded-lg p-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {summary}
            <span className="sr-only">
              . {card.receiveText}
              {card.givesText && `. ${card.givesText}`}
            </span>
          </PopoverTrigger>
          {children}
        </div>
      </PopoverAnchor>
      <PopoverContent
        // above the card, so its counts and its action stay in view
        side="top"
        align="start"
        sideOffset={8}
        collisionPadding={12}
        onPointerEnter={enter}
        onPointerLeave={leave}
        onOpenAutoFocus={(e) => e.preventDefault()}
        onCloseAutoFocus={(e) => e.preventDefault()}
        // the button already says all of this to a screen reader
        aria-hidden
        data-need-compat
        className="w-72 max-w-[calc(100vw-2rem)] gap-3 rounded-xl p-4"
      >
        <PopoverTitle className="heading-card text-base">Who can give to {card.label}</PopoverTitle>
        <div className="flex items-center justify-between gap-4">
          <ul className="flex flex-wrap gap-1.5">
            {card.receiveFrom.map((g) => (
              <li
                key={g}
                className={cn(
                  "inline-flex h-7 min-w-10 items-center justify-center rounded-full border px-2 text-[0.8125rem] font-semibold",
                  // the group itself stands out a little among its donors
                  g === card.label && "border-foreground",
                )}
              >
                {g}
              </li>
            ))}
          </ul>
          <p className="shrink-0 whitespace-nowrap text-xs text-muted-foreground">
            <span className="mr-1 text-lg leading-none font-semibold text-foreground tabular-nums">{card.readyFrom}</span>
            ready today
          </p>
        </div>
        {/* the ready count is the big number just above, so the sentence drops its own copy of it */}
        <p className="leading-snug text-pretty text-muted-foreground">{card.receiveText.replace(/ · [\d,]+ ready$/, "")}</p>
        <p className="border-t pt-2.5 text-xs leading-relaxed text-muted-foreground">
          {card.givesText && <span className="block font-medium text-foreground">{card.givesText}</span>}
          {COMPATIBILITY_NOTE}
        </p>
      </PopoverContent>
    </Popover>
  );
}
