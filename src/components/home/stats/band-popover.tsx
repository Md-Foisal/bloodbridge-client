"use client";

import { useEffect, useRef, useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

interface Props {
  trigger: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

// one step's breakdown, behind its name. a mouse opens it by resting on the name and a click keeps it open; a tap or
// Enter / Space toggles it; Esc or a click outside closes it. a real button, so it is in the tab order
export default function BandPopover({ trigger, children, className }: Props) {
  const [open, setOpen] = useState(false);
  // kept open by a click, a tap or the keyboard, so leaving with the mouse does not close it
  const pinned = useRef(false);
  // the focus goes back to the button only when the visitor opened it on purpose
  const focusBack = useRef(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const later = (next: boolean, ms: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      if (next || !pinned.current) setOpen(next);
    }, ms);
  };
  const enter = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse") later(true, 90);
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
      <PopoverTrigger
        onPointerEnter={enter}
        onPointerLeave={leave}
        onClick={(e) => {
          // the first click on a card opened by hover keeps it; the next one closes it
          e.preventDefault();
          window.clearTimeout(timer.current);
          const next = !(open && pinned.current);
          pinned.current = next;
          if (next) focusBack.current = true;
          setOpen(next);
        }}
        className={cn(
          "eyebrow group/band relative z-[2] -mx-2 -my-1 inline-flex min-h-7 w-fit cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-left outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:bg-accent data-[state=open]:text-foreground",
          className,
        )}
      >
        {trigger}
      </PopoverTrigger>
      <PopoverContent
        // above the name, so the number it explains stays in view
        side="top"
        align="start"
        sideOffset={8}
        collisionPadding={12}
        onPointerEnter={enter}
        onPointerLeave={leave}
        // opened by the mouse resting on it: the focus stays where it was
        onOpenAutoFocus={(e) => {
          if (!pinned.current) e.preventDefault();
        }}
        onCloseAutoFocus={(e) => {
          if (!focusBack.current) e.preventDefault();
          focusBack.current = false;
        }}
        className="w-72 max-w-[calc(100vw-2rem)] gap-3 rounded-xl p-4"
      >
        {children}
      </PopoverContent>
    </Popover>
  );
}
