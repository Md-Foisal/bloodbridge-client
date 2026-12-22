"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

const W = 96;
const H = 28;
const PAD = 4;

export interface SparkPoint {
  key: string;
  label: string;
  value: number;
  // "November: 15"
  text: string;
}

interface Props {
  points: SparkPoint[];
  // "New donors, 6 months"
  label: string;
  // changes with the time range: the old line fades out while the new one draws
  series: string;
  delay?: number;
}

// a few months or days as one thin line: no axes, a soft area under it and a dot on the newest point.
// it draws itself once when it comes on screen, and is simply there when motion is turned off.
// resting the mouse on it, a tap, or the arrow keys while it has the focus show one point's value
export default function Sparkline({ points, label, series, delay = 0 }: Props) {
  const reduce = useReducedMotion();
  const wrap = useRef<HTMLDivElement>(null);
  const tip = useRef<HTMLSpanElement>(null);
  const [picked, setPicked] = useState<number | null>(null);
  // only the first line waits for its turn in the row
  const [first] = useState(series);
  const count = points.length;
  const active = picked !== null && picked < count ? picked : null;

  const max = Math.max(...points.map((p) => p.value));
  const min = Math.min(...points.map((p) => p.value));
  const span = max - min || 1;
  const xy = points.map((p, i) => ({
    x: round(PAD + (i * (W - PAD * 2)) / Math.max(1, count - 1)),
    // a flat series sits in the middle
    y: round(max === min ? H / 2 : H - PAD - ((p.value - min) / span) * (H - PAD * 2)),
  }));
  const at = active === null ? null : xy[active];

  // the tooltip sits under the line, so the unit word above stays readable; it flips above only when the
  // window has no room below, and it is pulled back inside the window when it would stick out at the sides
  useLayoutEffect(() => {
    const box = wrap.current;
    const el = tip.current;
    if (!box || !el || !at) return;
    const rect = box.getBoundingClientRect();
    const width = el.offsetWidth;
    const lo = 8 - rect.left;
    const hi = document.documentElement.clientWidth - 8 - rect.left - width;
    el.style.left = `${Math.round(Math.min(Math.max((at.x / W) * rect.width - width / 2, lo), Math.max(lo, hi)))}px`;
    const below = rect.bottom + 6 + el.offsetHeight + 8 <= document.documentElement.clientHeight;
    el.style.top = below ? "" : "auto";
    el.style.bottom = below ? "" : "calc(100% + 4px)";
  });

  // a tap anywhere else puts the tooltip away
  useEffect(() => {
    if (active === null) return;
    const away = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setPicked(null);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [active]);

  if (count < 2) return null;

  const line = xy.map((p, i) => `${i ? "L" : "M"}${p.x} ${p.y}`).join("");
  const area = `${line}L${xy.at(-1)!.x} ${H}L${xy[0].x} ${H}Z`;
  const end = xy.at(-1)!;
  const view = { once: true, margin: "0px 0px -40px 0px" };
  const wait = series === first ? delay : 0;

  const nearest = (e: React.PointerEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    return Math.max(0, Math.min(count - 1, Math.round(((x - PAD) / (W - PAD * 2)) * (count - 1))));
  };

  function onKey(e: React.KeyboardEvent) {
    const from = active ?? count - 1;
    const next =
      e.key === "ArrowRight" || e.key === "ArrowUp"
        ? Math.min(count - 1, active === null ? from : from + 1)
        : e.key === "ArrowLeft" || e.key === "ArrowDown"
          ? Math.max(0, from - 1)
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? count - 1
              : -1;
    if (e.key === "Escape") setPicked(null);
    if (next < 0) return;
    e.preventDefault();
    setPicked(next);
  }

  return (
    <div
      ref={wrap}
      role="group"
      tabIndex={0}
      aria-label={`${label}, from ${points[0].text} to ${points.at(-1)!.text}. The left and right arrow keys read each point`}
      data-band-spark
      onKeyDown={onKey}
      onFocus={(e) => e.currentTarget.matches(":focus-visible") && setPicked((p) => p ?? count - 1)}
      onBlur={() => setPicked(null)}
      onPointerMove={(e) => e.pointerType === "mouse" && setPicked(nearest(e))}
      onPointerLeave={(e) => e.pointerType === "mouse" && setPicked(null)}
      onPointerDown={(e) => {
        if (e.pointerType === "mouse") return;
        const i = nearest(e);
        setPicked((p) => (p === i ? null : i));
      }}
      className="relative z-[2] -my-1 shrink-0 cursor-default touch-manipulation rounded-md py-1 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
    >
      <svg viewBox={`0 0 ${W} ${H}`} aria-hidden className="block h-7 w-24 overflow-visible text-foreground">
        <AnimatePresence>
          <motion.g key={series} exit={reduce ? undefined : { opacity: 0 }} transition={{ duration: 0.25 }}>
            <motion.path
              d={area}
              fill="currentColor"
              initial={reduce ? false : { opacity: 0 }}
              whileInView={{ opacity: 0.07 }}
              viewport={view}
              transition={{ duration: 0.5, delay: wait + 0.55 }}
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
              transition={{ duration: 0.9, delay: wait, ease: [0.22, 0.61, 0.36, 1] }}
            />
            <motion.circle
              cx={end.x}
              cy={end.y}
              r={2.5}
              fill="currentColor"
              initial={reduce ? false : { opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={view}
              transition={{ duration: 0.25, delay: wait + 0.85 }}
            />
          </motion.g>
        </AnimatePresence>
        {at && (
          <g data-band-marker>
            <line x1={at.x} x2={at.x} y1={0} y2={H} stroke="currentColor" strokeOpacity={0.25} strokeWidth={1} />
            <circle cx={at.x} cy={at.y} r={3.5} fill="currentColor" stroke="var(--card)" strokeWidth={1.5} />
          </g>
        )}
      </svg>
      {active !== null && (
        <span
          ref={tip}
          aria-hidden
          data-band-tip
          className="pointer-events-none absolute top-full left-0 z-20 mt-1.5 rounded-md bg-foreground px-2 py-1 text-xs leading-tight font-medium whitespace-nowrap text-background shadow-sm"
        >
          {points[active].text}
        </span>
      )}
      <span aria-live="polite" className="sr-only">
        {active !== null ? points[active].text : ""}
      </span>
    </div>
  );
}

function round(n: number) {
  return Math.round(n * 10) / 10;
}
