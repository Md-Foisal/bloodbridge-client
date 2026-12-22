"use client";

import { useEffect, useRef } from "react";
import { HALFTONE } from "./bd-geo";

// dot radius and strength for the four sizes: small and light at the coast, full size inland
const TIER_R = [0.85, 1.05, 1.25, 1.45];
const TIER_ALPHA = [0.62, 0.76, 0.88, 1];
// grid dots this close to an open request turn red, in map units
const HEAT_R = 30;

interface Dot {
  x: number;
  y: number;
  tier: number;
}

// worked out once for the whole site, from the short strings in bd-geo.ts
const DOTS: Dot[] = [];
HALFTONE.rows.forEach((row, r) => {
  const y = HALFTONE.y + r * HALFTONE.step * 0.866;
  const x0 = HALFTONE.x + (r % 2 ? HALFTONE.step / 2 : 0);
  for (let c = 0; c < row.length; c++) {
    if (row[c] !== " ") DOTS.push({ x: x0 + c * HALFTONE.step, y, tier: Number(row[c]) });
  }
});

interface Props {
  // the same box as the svg that lies over this canvas
  box: { x: number; y: number; w: number; h: number };
  // map positions of the places with an open request
  hot: { x: number; y: number }[];
}

// the land as a fine grid of dots, painted on a canvas so the page does not carry
// five thousand svg circles. it repaints when the size, the theme or the open requests change
export default function Halftone({ box, hot }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const hotKey = hot.map((h) => `${h.x},${h.y}`).join(";");

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const spots = hotKey ? hotKey.split(";").map((s) => s.split(",").map(Number)) : [];
    let frame = 0;

    function paint() {
      if (!canvas || !ctx) return;
      const width = canvas.clientWidth;
      if (!width) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 3);
      const scale = (width / box.w) * ratio;
      canvas.width = Math.round(box.w * scale);
      canvas.height = Math.round(box.h * scale);
      const css = getComputedStyle(canvas);
      const grey = css.getPropertyValue("--map-half").trim() || "#7e948b";
      const red = css.getPropertyValue("--primary").trim() || "#b4121f";
      ctx.setTransform(scale, 0, 0, scale, -box.x * scale, -box.y * scale);
      ctx.clearRect(box.x, box.y, box.w, box.h);

      ctx.fillStyle = grey;
      for (let tier = 0; tier < TIER_R.length; tier++) {
        ctx.globalAlpha = TIER_ALPHA[tier];
        ctx.beginPath();
        for (const d of DOTS) {
          if (d.tier !== tier) continue;
          ctx.moveTo(d.x + TIER_R[tier], d.y);
          ctx.arc(d.x, d.y, TIER_R[tier], 0, Math.PI * 2);
        }
        ctx.fill();
      }

      if (spots.length) {
        ctx.fillStyle = red;
        for (const d of DOTS) {
          let heat = 0;
          for (const [x, y] of spots) heat = Math.max(heat, 1 - Math.hypot(d.x - x, d.y - y) / HEAT_R);
          if (heat <= 0.06) continue;
          ctx.globalAlpha = Math.pow(heat, 1.4);
          ctx.beginPath();
          ctx.arc(d.x, d.y, 1.05 + heat * 0.9, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }

    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(paint);
    };
    paint();
    const size = new ResizeObserver(schedule);
    size.observe(canvas);
    // the theme is a class on <html>; the dots take their colours from it
    const theme = new MutationObserver(schedule);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      theme.disconnect();
    };
  }, [box.x, box.y, box.w, box.h, hotKey]);

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 size-full" />;
}
