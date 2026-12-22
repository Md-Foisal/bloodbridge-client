"use client";

import { motion, useReducedMotion } from "motion/react";

const W = 96;
const H = 28;
const PAD = 4;

// six months as one thin line: no axes, a soft area under it and a dot on the newest month.
// it draws itself once when it comes on screen, and is simply there when motion is turned off
export default function Sparkline({ points, label, delay = 0 }: { points: number[]; label: string; delay?: number }) {
  const reduce = useReducedMotion();
  if (points.length < 2) return null;

  const max = Math.max(...points);
  const min = Math.min(...points);
  const span = max - min || 1;
  const xy = points.map((v, i) => ({
    x: round(PAD + (i * (W - PAD * 2)) / (points.length - 1)),
    // a flat series sits in the middle
    y: round(max === min ? H / 2 : H - PAD - ((v - min) / span) * (H - PAD * 2)),
  }));
  const line = xy.map((p, i) => `${i ? "L" : "M"}${p.x} ${p.y}`).join("");
  const area = `${line}L${xy.at(-1)!.x} ${H}L${xy[0].x} ${H}Z`;
  const end = xy.at(-1)!;
  const view = { once: true, margin: "0px 0px -40px 0px" };

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`${label}: ${points.join(", ")}`}
      className="h-7 w-24 shrink-0 overflow-visible text-foreground"
    >
      <motion.path
        d={area}
        fill="currentColor"
        initial={reduce ? false : { opacity: 0 }}
        whileInView={{ opacity: 0.07 }}
        viewport={view}
        transition={{ duration: 0.5, delay: delay + 0.55 }}
        style={reduce ? { opacity: 0.07 } : undefined}
      />
      <motion.path
        d={line}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reduce ? false : { pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={view}
        transition={{ duration: 0.9, delay, ease: [0.22, 0.61, 0.36, 1] }}
      />
      <motion.circle
        cx={end.x}
        cy={end.y}
        r={2.5}
        fill="currentColor"
        initial={reduce ? false : { opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={view}
        transition={{ duration: 0.25, delay: delay + 0.85 }}
      />
    </svg>
  );
}

function round(n: number) {
  return Math.round(n * 10) / 10;
}
