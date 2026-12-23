"use client";

import { animate, motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { useHydrated } from "../map/motion";

interface Change {
  from: number;
  to: number;
  delta: number;
  // "+3", "−1"
  text: string;
}

interface Props {
  value: number;
  format: (n: number) => string;
  delay?: number;
  // set on the refresh where the number moved, with a key that is new for each such refresh
  change?: Change | null;
  changeKey?: number;
}

const EASE = [0.22, 0.61, 0.36, 1] as const;

// a band number. it counts up once when it first comes on screen. later, when a refresh brings a new value,
// only the digits that differ roll to it and a small "+N" floats up beside it and fades.
// the server, screen readers and visitors with motion turned off get the final number straight away
export default function LiveNumber({ value, format, delay = 0, change, changeKey = 0 }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const hydrated = useHydrated();
  const inView = useInView(ref, { once: true, margin: "0px 0px -40px 0px" });
  const live = hydrated && !reduce && typeof IntersectionObserver !== "undefined";
  const [shown, setShown] = useState<number | null>(null);
  const now = useRef(0);
  const [counted, setCounted] = useState(false);
  // the last change that has finished playing; one that was there before the first paint is never played
  const [played, setPlayed] = useState(changeKey);

  useEffect(() => {
    if (!live || !inView || counted) return;
    // a value that changes while it is still counting carries on from the number on screen, not from zero
    const start = now.current;
    const controls = animate(start, value, {
      duration: start ? 0.6 : 1.1,
      delay: start ? 0 : delay,
      ease: EASE,
      onUpdate: (n) => {
        now.current = n;
        setShown(Math.round(n));
      },
      onComplete: () => setCounted(true),
    });
    return () => controls.stop();
  }, [live, inView, value, delay, counted]);

  // before it starts the place is held by a zero, never left there: it runs as soon as it is seen
  const visible = !live || counted ? value : (shown ?? 0);
  const rolling = live && counted && change && change.to === value && changeKey !== played ? change : null;

  return (
    <span ref={ref} className="relative inline-block tabular-nums">
      <span aria-hidden className={rolling ? "text-transparent" : undefined}>
        {format(visible)}
      </span>
      <span className="sr-only">{format(value)}</span>
      {rolling && (
        <>
          <Roll key={`roll-${changeKey}`} from={format(rolling.from)} to={format(rolling.to)} up={rolling.delta > 0} />
          {/* green for more, quiet ink for less: red is kept for blood that is needed */}
          <motion.span
            key={`float-${changeKey}`}
            aria-hidden
            data-band-float
            className={cn(
              "pointer-events-none absolute top-0 left-full z-10 ml-1.5 text-base leading-none font-semibold tracking-normal whitespace-nowrap",
              rolling.delta > 0 ? "text-success" : "text-muted-foreground",
            )}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: [0, 1, 1, 0], y: -14 }}
            transition={{ duration: 2.4, times: [0, 0.12, 0.75, 1], ease: "easeOut" }}
            onAnimationComplete={() => setPlayed(changeKey)}
          >
            {rolling.text}
          </motion.span>
        </>
      )}
    </span>
  );
}

// the old number slides out and the new one in, one digit at a time from the right; digits that stay do not move
function Roll({ from, to, up }: { from: string; to: string; up: boolean }) {
  const width = Math.max(from.length, to.length);
  const a = from.padStart(width, " ");
  const b = to.padStart(width, " ");
  return (
    <span aria-hidden className="absolute inset-y-0 right-0 flex overflow-hidden whitespace-pre">
      {[...b].map((next, i) => {
        const prev = a[i];
        if (prev === next) return <span key={i}>{next}</span>;
        const cells = up ? [prev, next] : [next, prev];
        return (
          <span key={i} className="relative">
            {/* holds the width of the place */}
            <span className="invisible">{next === " " ? prev : next}</span>
            <motion.span
              className="absolute inset-x-0 top-0 flex flex-col items-center"
              initial={{ y: up ? "0%" : "-50%" }}
              animate={{ y: up ? "-50%" : "0%" }}
              transition={{ duration: 0.7, delay: (width - 1 - i) * 0.06, ease: EASE }}
            >
              {cells.map((c, k) => (
                <span key={k} className="block">
                  {c}
                </span>
              ))}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}
