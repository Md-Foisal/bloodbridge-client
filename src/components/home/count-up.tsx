"use client";

import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useHydrated } from "./map/motion";

interface Props {
  value: number;
  format?: (n: number) => string;
  delay?: number;
}

// a number that counts up to its value once, the first time it is on screen.
// the server, screen readers and visitors with motion turned off get the final number straight away
export default function CountUp({ value, format = String, delay = 0 }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const hydrated = useHydrated();
  const inView = useInView(ref, { once: true, margin: "0px 0px -40px 0px" });
  const live = hydrated && !reduce && typeof IntersectionObserver !== "undefined";
  const [shown, setShown] = useState<number | null>(null);
  const now = useRef(0);

  useEffect(() => {
    if (!live || !inView) return;
    // a value that changes while it is still counting carries on from the number on screen, not from zero
    const start = now.current;
    const controls = animate(start, value, {
      duration: start ? 0.6 : 1.1,
      delay: start ? 0 : delay,
      ease: [0.22, 0.61, 0.36, 1],
      onUpdate: (n) => {
        now.current = n;
        setShown(Math.round(n));
      },
    });
    return () => controls.stop();
  }, [live, inView, value, delay]);

  // before it starts the place is held by a zero, never left there: it runs as soon as it is seen
  const visible = !live ? value : (shown ?? 0);

  return (
    <span ref={ref}>
      <span aria-hidden>{format(visible)}</span>
      <span className="sr-only">{format(value)}</span>
    </span>
  );
}
