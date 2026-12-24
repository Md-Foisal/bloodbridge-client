"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { Check, Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { FLOW_SAMPLE, FLOW_STEPS } from "./use-flow-data";

// ink and grey only: the section's one red is the drop and the line it fills
const chipLook = [
  "border-border text-muted-foreground",
  "border-foreground/45 text-foreground",
  "border-foreground bg-foreground text-background",
];

function Chip({ at }: { at: number }) {
  return (
    <span className={cn("inline-flex h-6 items-center gap-1 rounded-full border px-2.5 text-xs font-semibold whitespace-nowrap", chipLook[at])}>
      {at === 2 && <Check className="size-3" strokeWidth={3} />}
      {FLOW_STEPS[at].status}
    </span>
  );
}

// nobody yet: a dashed ring. then the donor's face. on Done a green tick pops on it once
function Avatar({ at, live }: { at: number; live: boolean }) {
  return (
    <span
      className={cn(
        "relative flex size-8 shrink-0 items-center justify-center rounded-full",
        at === 0 ? "border border-dashed border-muted-foreground/60" : "bg-muted",
      )}
    >
      {at > 0 && <Image src={FLOW_SAMPLE.donorPhoto} alt="" width={32} height={32} className="size-8 rounded-full object-cover" />}
      {at === 2 && (
        <motion.span
          data-flow-tick
          initial={live ? { scale: 0.4, opacity: 0 } : false}
          animate={{ scale: [0.4, 1.25, 1], opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.15, ease: "easeOut" }}
          className="absolute -right-1 -bottom-1 flex size-4 items-center justify-center rounded-full bg-success text-white ring-2 ring-background"
        >
          <Check className="size-2.5" strokeWidth={3.5} />
        </motion.span>
      )}
    </span>
  );
}

function StateRow({ at, live = false }: { at: number; live?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <Avatar at={at} live={live} />
      <span className="flex min-w-0 flex-col">
        <span className={cn("text-[0.9375rem] leading-tight font-medium", at === 0 && "text-muted-foreground")}>{FLOW_SAMPLE.states[at]}</span>
        {at > 0 && <span className="mt-0.5 text-[0.8125rem] leading-tight text-muted-foreground">{FLOW_SAMPLE.donor}</span>}
      </span>
    </span>
  );
}

interface Props {
  // which status the card shows: 0 pending, 1 in progress, 2 done
  at: number;
  // every status at once, nothing moving (reduced motion)
  still: boolean;
  // phones: the card plays by itself, so it carries a pause / play control (wide screens follow the scroll)
  playing: boolean;
  onToggle: () => void;
  className?: string;
}

// one made-up request, labelled "Example", walking through the three statuses. each change slides in so it is seen
export default function SampleCard({ at, still, playing, onToggle, className }: Props) {
  const fade = { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -8 }, transition: { duration: 0.3, ease: "easeOut" } } as const;
  const slide = { initial: { opacity: 0, x: -14 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: 14 }, transition: { duration: 0.35, ease: "easeOut" } } as const;
  return (
    <div data-flow-card data-state={still ? "all" : FLOW_STEPS[at].key} className={cn("relative overflow-hidden rounded-xl border bg-background", className)}>
      <p className="sr-only">
        Example request: {FLOW_SAMPLE.group}, {FLOW_SAMPLE.hospital}, {FLOW_SAMPLE.when}. It goes from Pending to In progress when a donor confirms,
        and then to Done.
      </p>
      {/* a tap anywhere on the card stops it too; the button below is the control everyone can reach */}
      <div aria-hidden className="p-5" onClick={still ? undefined : onToggle}>
        <div className="flex h-6 items-center justify-between gap-3">
          <span className="eyebrow">Example</span>
          {!still && (
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={at} {...fade} className="inline-flex">
                <Chip at={at} />
              </motion.span>
            </AnimatePresence>
          )}
        </div>
        <div className="mt-4 flex items-center gap-3.5">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full border-[1.5px] border-foreground text-lg font-bold tracking-tight">
            {FLOW_SAMPLE.group}
          </span>
          <span className="min-w-0">
            <span className="block leading-snug font-semibold">{FLOW_SAMPLE.hospital}</span>
            <span className="mt-0.5 block text-[0.9375rem] text-muted-foreground tabular-nums">{FLOW_SAMPLE.when}</span>
          </span>
        </div>
        {still ? (
          <ul data-flow-strip className="mt-4 grid gap-2.5 border-t pt-4">
            {FLOW_STEPS.map((s, i) => (
              <li key={s.key} className="flex items-center justify-between gap-3">
                <StateRow at={i} />
                <Chip at={i} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-4 flex h-14 items-end border-t pr-12">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={at} {...slide} className="inline-flex">
                <StateRow at={at} live />
              </motion.span>
            </AnimatePresence>
          </div>
        )}
      </div>
      {/* how far along the example is, in ink: thirds, the same steps as the line beside it */}
      {!still && (
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-[3px] bg-border">
          <span
            data-flow-bar
            className="block h-full origin-left bg-foreground/70 transition-transform duration-[600ms] ease-in-out motion-reduce:transition-none"
            style={{ transform: `scaleX(${(at + 1) / FLOW_STEPS.length})` }}
          />
        </span>
      )}
      {!still && (
        <button
          type="button"
          onClick={onToggle}
          aria-label={playing ? "Pause the example" : "Play the example"}
          className="absolute right-4 bottom-4 flex size-9 cursor-pointer items-center justify-center rounded-full border text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background lg:hidden"
        >
          {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
        </button>
      )}
    </div>
  );
}
