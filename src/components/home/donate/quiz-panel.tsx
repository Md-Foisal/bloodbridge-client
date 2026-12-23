"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { BloodGroup } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { CompatGrid, ORDER, receiversOf, show } from "./compat";

export interface QuizState {
  step: number;
  total: number;
  current: { id: string; text: string } | null;
  answers: boolean[];
  done: boolean;
  result: { canDonate: boolean; title: string; reasons: string[]; retryHint: string | null } | null;
  answer: (yes: boolean) => void;
  back: () => void;
  reset: () => void;
}

// "Can I donate?": one question at a time, Y and N answer it, back goes one step.
// after each answer the focus moves to the next question (or the result), so a screen reader reads it at once
export default function QuizPanel({ quiz, onGiveTo }: { quiz: QuizState; onGiveTo: (g?: BloodGroup) => void }) {
  const { step, total, current, done, result } = quiz;
  const reduce = useReducedMotion();
  const moved = useRef(false);
  const [group, setGroup] = useState<BloodGroup | null>(null);

  // not on the first paint: only after the visitor has answered something
  const title = useCallback((el: HTMLParagraphElement | null) => {
    if (el && moved.current) el.focus({ preventScroll: true });
  }, []);

  const go = (fn: () => void) => () => {
    moved.current = true;
    fn();
  };
  const restart = go(() => {
    setGroup(null);
    quiz.reset();
  });

  // Y / N while the focus is in the quiz, but never while typing or on another button's own keys
  const onKey = (e: React.KeyboardEvent) => {
    if (done || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k !== "y" && k !== "n") return;
    e.preventDefault();
    go(() => quiz.answer(k === "y"))();
  };

  return (
    <div onKeyDown={onKey} className="flex flex-1 flex-col">
      <div className="flex items-center justify-between gap-4">
        <ol aria-hidden className="flex gap-2">
          {Array.from({ length: total }, (_, i) => (
            <li
              key={i}
              className={cn(
                "h-2 rounded-full transition-[width,background-color] duration-200 motion-reduce:transition-none",
                i < step ? "w-2 bg-foreground" : i === step && !done ? "w-6 bg-primary" : "w-2 bg-border",
              )}
            />
          ))}
        </ol>
        <p className="eyebrow" role="status">
          {done ? "Result" : `Question ${step + 1} of ${total}`}
        </p>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={done ? "result" : step}
          className="reveal flex flex-1 flex-col"
          initial={{ opacity: 0, x: reduce ? 0 : 12 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: reduce ? 0 : -12 }}
          transition={{ duration: reduce ? 0 : 0.2, ease: "easeOut" }}
        >
          {result ? (
            result.canDonate ? (
              <>
                <div className="mt-6 flex items-start gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-foreground text-background">
                    <Check aria-hidden className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <p ref={title} tabIndex={-1} className="heading-card text-xl outline-none sm:text-2xl">
                      {result.title}
                    </p>
                    <p className="mt-1 text-muted-foreground">Pick your blood group to see who it can help.</p>
                  </div>
                </div>
                <div role="group" aria-label="Your blood group" className="mt-4 flex flex-wrap gap-1.5">
                  {ORDER.map((g) => (
                    <button
                      key={g}
                      type="button"
                      aria-pressed={group === g}
                      onClick={() => setGroup(g)}
                      className={cn(
                        "inline-flex h-8 min-w-11 items-center justify-center rounded-full border px-2.5 text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                        group === g ? "border-foreground bg-foreground text-background" : "hover:border-foreground",
                      )}
                    >
                      {show(g)}
                    </button>
                  ))}
                </div>
                {group && (
                  <div className="mt-4">
                    <p aria-live="polite" className="text-sm">
                      <strong className="font-semibold">{show(group)}</strong> can give to {receiversOf(group).length} of 8 groups.
                    </p>
                    <div className="mt-2 max-w-xs">
                      <CompatGrid mine={group} compact />
                    </div>
                  </div>
                )}
                <div className="mt-auto flex flex-wrap items-center gap-2 pt-6">
                  <Button asChild size="lg">
                    <Link href={group ? `/register?bloodGroup=${encodeURIComponent(group)}` : "/register"}>Join as a donor</Link>
                  </Button>
                  <Button type="button" variant="ghost" size="lg" onClick={restart}>
                    <RotateCcw aria-hidden data-icon="inline-start" />
                    Start again
                  </Button>
                </div>
              </>
            ) : (
              <>
                <div className="mt-6 min-w-0">
                  <p ref={title} tabIndex={-1} className="heading-card text-xl outline-none sm:text-2xl">
                    {result.title}
                  </p>
                  <ul className={cn("mt-3 grid gap-2 leading-relaxed text-muted-foreground", result.reasons.length > 1 && "list-disc pl-5")}>
                    {result.reasons.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                  {result.retryHint && <p className="mt-4 border-l-2 border-foreground/40 pl-4 font-medium">{result.retryHint}</p>}
                </div>
                <div className="mt-auto flex flex-wrap items-center gap-2 pt-6">
                  <Button type="button" size="lg" variant="outline" onClick={() => onGiveTo()}>
                    Who can I give to?
                    <ArrowRight aria-hidden data-icon="inline-end" />
                  </Button>
                  <Button type="button" variant="ghost" size="lg" onClick={restart}>
                    <RotateCcw aria-hidden data-icon="inline-start" />
                    Start again
                  </Button>
                </div>
              </>
            )
          ) : (
            <>
              <p ref={title} tabIndex={-1} className="heading-card mt-8 max-w-lg text-xl text-balance outline-none sm:text-2xl">
                {current?.text}
              </p>
              <div className="mt-auto pt-8">
                <div className="grid max-w-sm grid-cols-2 gap-3">
                  <Button type="button" size="lg" variant="outline" aria-keyshortcuts="Y" onClick={go(() => quiz.answer(true))}>
                    Yes
                    <kbd aria-hidden className="ml-1 hidden font-sans text-xs font-medium text-muted-foreground sm:inline">
                      Y
                    </kbd>
                  </Button>
                  <Button type="button" size="lg" variant="outline" aria-keyshortcuts="N" onClick={go(() => quiz.answer(false))}>
                    No
                    <kbd aria-hidden className="ml-1 hidden font-sans text-xs font-medium text-muted-foreground sm:inline">
                      N
                    </kbd>
                  </Button>
                </div>
                <Button type="button" variant="ghost" className={cn("mt-3 -ml-3", step === 0 && "invisible")} disabled={step === 0} onClick={go(quiz.back)}>
                  <ArrowLeft aria-hidden data-icon="inline-start" />
                  Back
                </Button>
              </div>
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
