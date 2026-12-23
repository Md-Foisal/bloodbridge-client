"use client";

import { AnimatePresence, motion } from "motion/react";
import { Check, Pause, Play, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";
import { FLOW_SAMPLE, FLOW_STEPS } from "./use-flow-data";

// ink and grey only: the section's one red is the progress line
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

// nobody yet: a dashed ring. then a plain grey person, never a face or a name
function Avatar({ at }: { at: number }) {
  return (
    <span
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-full",
        at === 0 ? "border border-dashed border-muted-foreground/60" : "bg-muted text-muted-foreground",
      )}
    >
      {at > 0 && <UserRound className="size-4" />}
    </span>
  );
}

function StateRow({ at }: { at: number }) {
  return (
    <span className="flex items-center gap-3">
      <Avatar at={at} />
      <span className={cn("text-[0.9375rem] leading-tight font-medium", at === 0 && "text-muted-foreground")}>{FLOW_SAMPLE.states[at]}</span>
    </span>
  );
}

interface Props {
  // which status the card shows: 0 pending, 1 in progress, 2 done
  at: number;
  // every status at once, nothing moving (reduced motion)
  still: boolean;
  // phones: the card plays by itself, so it carries a pause / play control
  playing: boolean;
  onToggle: () => void;
  className?: string;
}

// one made-up request, labelled "Example", walking through the three statuses
export default function SampleCard({ at, still, playing, onToggle, className }: Props) {
  const fade = { initial: { opacity: 0, y: 4 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -4 }, transition: { duration: 0.22 } };
  return (
    <div data-flow-card data-state={still ? "all" : FLOW_STEPS[at].key} className={cn("relative rounded-xl border bg-background", className)}>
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
          <div className="mt-4 flex h-12 items-end border-t">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={at} {...fade} className="inline-flex">
                <StateRow at={at} />
              </motion.span>
            </AnimatePresence>
          </div>
        )}
      </div>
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
