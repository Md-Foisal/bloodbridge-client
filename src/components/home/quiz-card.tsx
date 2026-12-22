"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useRef } from "react";
import { ArrowLeft, Check, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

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

// one question at a time. after each answer the keyboard focus moves to the
// next question (or the result), so a screen reader reads it without hunting
export default function QuizCard({ quiz, note }: { quiz: QuizState; note: string }) {
  const { step, total, current, done, result } = quiz;
  const reduce = useReducedMotion();
  const moved = useRef(false);

  // runs when the next question (or the result) has taken the place of the old one.
  // not on the first paint: only after the visitor has answered something
  const title = useCallback((el: HTMLParagraphElement | null) => {
    if (el && moved.current) el.focus({ preventScroll: true });
  }, []);

  const go = (fn: () => void) => () => {
    moved.current = true;
    fn();
  };

  return (
    <div className="flex min-h-[23rem] flex-col rounded-xl border bg-background p-6 sm:p-8">
      <div className="flex items-center justify-between gap-4">
        <ol aria-hidden className="flex gap-2">
          {Array.from({ length: total }, (_, i) => (
            <li
              key={i}
              className={cn(
                "h-2 rounded-full transition-[width,background-color] duration-200",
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
          initial={{ opacity: 0, x: reduce ? 0 : 10 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: reduce ? 0 : -10 }}
          transition={{ duration: reduce ? 0 : 0.2, ease: "easeOut" }}
        >
          {result ? (
            <>
              <div className="mt-8 flex items-start gap-4">
                {result.canDonate && (
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-foreground text-background">
                    <Check aria-hidden className="size-5" />
                  </span>
                )}
                <div className="min-w-0">
                  <p ref={title} tabIndex={-1} className="heading-card text-2xl outline-none">
                    {result.title}
                  </p>
                  <ul className={cn("mt-3 grid gap-2 leading-relaxed text-muted-foreground", result.reasons.length > 1 && "list-disc pl-5")}>
                    {result.reasons.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                  {result.retryHint && <p className="mt-4 border-l-2 border-primary pl-4 font-medium">{result.retryHint}</p>}
                </div>
              </div>
              <div className="mt-auto flex flex-wrap items-center gap-3 pt-8">
                {result.canDonate ? (
                  <Button asChild size="lg">
                    <Link href="/register">Join as a donor</Link>
                  </Button>
                ) : (
                  <Button asChild size="lg" variant="outline">
                    <Link href="/donation-requests">See open requests to share</Link>
                  </Button>
                )}
                <Button type="button" variant="ghost" size="lg" onClick={go(quiz.reset)}>
                  <RotateCcw aria-hidden data-icon="inline-start" />
                  Start again
                </Button>
              </div>
            </>
          ) : (
            <>
              <p ref={title} tabIndex={-1} className="heading-card mt-8 max-w-lg text-2xl text-balance outline-none">
                {current?.text}
              </p>
              <div className="mt-auto pt-8">
                <div className="grid max-w-sm grid-cols-2 gap-3">
                  <Button type="button" size="lg" variant="outline" onClick={go(() => quiz.answer(true))}>
                    Yes
                  </Button>
                  <Button type="button" size="lg" variant="outline" onClick={go(() => quiz.answer(false))}>
                    No
                  </Button>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  className={cn("mt-3 -ml-3", step === 0 && "invisible")}
                  disabled={step === 0}
                  onClick={go(quiz.back)}
                >
                  <ArrowLeft aria-hidden data-icon="inline-start" />
                  Previous question
                </Button>
              </div>
            </>
          )}
        </motion.div>
      </AnimatePresence>

      <p className="mt-6 border-t pt-4 text-sm text-muted-foreground">{note}</p>
    </div>
  );
}
