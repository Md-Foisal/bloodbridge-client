"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { findPoint, makeProjection, nearestTo, type Region } from "./region";

interface Props {
  region: Region;
  focusId: string;
  // ids of the places that have an open request right now
  openIds?: string[];
  // open requests per place id, for the small note that shows on hover or tap
  openCounts?: Record<string, number>;
  // donors per place id. left out of the note when the page does not have it
  donorCounts?: Record<string, number>;
  // false stops the looping rings, for example while the map is off screen
  moving?: boolean;
  onPick?: (id: string) => void;
}

const RINGS = [50, 100];

// room above and below the map, in map units, where cut-off rings fade out
const EDGE = 24;

// timing of the three lines, in seconds. the panel next to the map uses the same numbers
export const LINE_START = 0.15;
export const LINE_GAP = 0.32;
export const LINE_DRAW = 0.6;

// the note stays this long after a tap, where there is no pointer to leave the dot
const NOTE_MS = 2600;
const DRAW_EASE = [0.45, 0, 0.2, 1] as const;

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

const noop = () => () => {};

// false on the server and on the first browser render, true after that.
// animations that start from "hidden" only run once this is true, so the
// page the server sends is always complete
export function useHydrated() {
  return useSyncExternalStore(noop, () => true, () => false);
}

function degreeLabel(value: number, positive: string, negative: string) {
  return `${Math.abs(value)}°${value >= 0 ? positive : negative}`;
}

// the region drawn only from its places: one dot each, no borders.
// the picked place gets distance rings and lines to its three nearest places
export default function DotMap({ region, focusId, openIds = [], openCounts, donorCounts, moving = true, onPick }: Props) {
  const reduce = useReducedMotion();
  const hydrated = useHydrated();
  const live = hydrated && !reduce;
  const [note, setNote] = useState<{ id: string; byTap: boolean } | null>(null);

  // a note opened by a tap closes by itself
  useEffect(() => {
    if (!note?.byTap) return;
    const timer = window.setTimeout(() => setNote(null), NOTE_MS);
    return () => window.clearTimeout(timer);
  }, [note]);

  const view = makeProjection(region.points);
  const { bounds } = view;
  const focus = findPoint(region, focusId) ?? region.points[0];
  const here = view.project(focus.lat, focus.lon);
  const near = nearestTo(region, focus.id, 3);

  const lats: number[] = [];
  for (let lat = Math.ceil(bounds.minLat); lat <= Math.floor(bounds.maxLat); lat++) lats.push(lat);
  const lons: number[] = [];
  for (let lon = Math.ceil(bounds.minLon); lon <= Math.floor(bounds.maxLon); lon++) lons.push(lon);

  const label =
    `${region.name} drawn as ${region.points.length} dots, one for each ${region.unit.one}. ` +
    `${focus.name} is selected. Nearest: ` +
    near.map((n) => `${n.point.name} ${Math.round(n.km)} km away`).join(", ") +
    ".";

  const noted = note ? findPoint(region, note.id) : undefined;
  const notedAt = noted ? view.project(noted.lat, noted.lon) : null;
  const notedOpen = noted ? (openCounts?.[noted.id] ?? (openIds.includes(noted.id) ? 1 : 0)) : 0;
  const notedDonors = noted ? donorCounts?.[noted.id] : undefined;

  // rings around a place near the edge stop inside the map and fade out there,
  // so they never run over the panel under the map or the text above it
  const fade = (EDGE / (view.height + 2 * EDGE)) * 100;
  const edgeFade = `linear-gradient(to bottom, transparent 0, #000 ${fade}%, #000 ${100 - fade}%, transparent 100%)`;

  return (
    <div className="relative">
    <svg
      viewBox={`0 ${-EDGE} ${view.width} ${view.height + 2 * EDGE}`}
      role="img"
      aria-label={label}
      className="block h-auto w-full overflow-hidden"
      style={{ maskImage: edgeFade, WebkitMaskImage: edgeFade }}
    >
      <g aria-hidden>
        {lats.map((lat) => {
          const y = view.project(lat, bounds.minLon).y;
          return (
            <g key={`lat${lat}`}>
              <line x1={0} x2={view.width} y1={y} y2={y} className="stroke-grid" />
              <text x={2} y={y - 4} className="fill-muted-foreground text-[10px] font-medium">
                {degreeLabel(lat, "N", "S")}
              </text>
            </g>
          );
        })}
        {lons.map((lon) => {
          const x = view.project(bounds.minLat, lon).x;
          return (
            <g key={`lon${lon}`}>
              <line y1={0} y2={view.height} x1={x} x2={x} className="stroke-grid" />
              <text x={x + 4} y={view.height - 4} className="fill-muted-foreground text-[10px] font-medium">
                {degreeLabel(lon, "E", "W")}
              </text>
            </g>
          );
        })}

        {/* rings and lines are redrawn when another place is picked:
            the rings fade in, then the three lines draw out one after another */}
        <AnimatePresence initial={false}>
        <motion.g
          key={live ? focus.id : "still"}
          className="reveal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.35, ease: "easeOut" }}
        >
          {RINGS.map((km) => {
            const r = view.kmToPx(km);
            return (
              <g key={km}>
                <circle cx={here.x} cy={here.y} r={r} fill="none" strokeDasharray="2 4" className="stroke-primary" />
                <text x={here.x + r * 0.72} y={here.y + r * 0.72 + 11} className="fill-primary text-[10px] font-semibold">
                  {km} km
                </text>
              </g>
            );
          })}
          {near.map((n, i) => {
            const to = view.project(n.point.lat, n.point.lon);
            const delay = LINE_START + i * LINE_GAP;
            return (
              <g key={n.point.id}>
                <motion.line
                  x1={here.x}
                  y1={here.y}
                  x2={to.x}
                  y2={to.y}
                  strokeWidth={1.2}
                  strokeLinecap="round"
                  className="stroke-foreground"
                  initial={live ? { pathLength: 0, opacity: 0 } : false}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{
                    pathLength: { duration: LINE_DRAW, delay, ease: DRAW_EASE },
                    opacity: { duration: 0.12, delay },
                  }}
                />
                {/* a thin ring lands on each near place as its line arrives */}
                <motion.circle
                  cx={to.x}
                  cy={to.y}
                  r={8.5}
                  fill="none"
                  strokeWidth={1.2}
                  className="stroke-foreground"
                  initial={live ? { opacity: 0 } : false}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3, delay: delay + LINE_DRAW - 0.1, ease: "easeOut" }}
                />
              </g>
            );
          })}
        </motion.g>
        </AnimatePresence>

        {/* need: a soft ring breathes out from every place with an open request.
            css only, so it costs nothing, and it is off with reduced motion */}
        {live &&
          region.points.map((p, i) => {
            if (p.id === focus.id || !openIds.includes(p.id)) return null;
            const { x, y } = view.project(p.lat, p.lon);
            return (
              <circle
                key={`need-${p.id}`}
                cx={x}
                cy={y}
                r={5.5}
                fill="none"
                strokeWidth={1.4}
                className="need-ring pointer-events-none stroke-primary"
                style={{ animationDelay: `${(i % 5) * -0.56}s`, animationPlayState: moving ? "running" : "paused" }}
              />
            );
          })}

        {region.points.map((p, i) => {
          const { x, y } = view.project(p.lat, p.lon);
          const isFocus = p.id === focus.id;
          const open = openIds.includes(p.id);
          const offset = region.labels[p.id];
          return (
            <g
              key={p.id}
              onClick={() => {
                onPick?.(p.id);
                setNote((n) => (n && !n.byTap ? n : { id: p.id, byTap: true }));
              }}
              onPointerEnter={(e) => e.pointerType === "mouse" && setNote({ id: p.id, byTap: false })}
              onPointerLeave={(e) => e.pointerType === "mouse" && setNote(null)}
              className={onPick ? "cursor-pointer" : undefined}
            >
              <motion.circle
                cx={x}
                cy={y}
                r={isFocus ? 6 : 4.6}
                className={`reveal ${isFocus || open ? "fill-primary" : "fill-foreground"}`}
                initial={{ opacity: 0, scale: 0.4 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: reduce ? 0 : 0.4, delay: reduce ? 0 : 0.15 + i * 0.012, ease: "easeOut" }}
              />
              {/* a bigger invisible circle so the dot is easy to tap */}
              <circle cx={x} cy={y} r={11} fill="transparent" />
              {offset && !isFocus && (
                <text
                  x={x + offset.dx}
                  y={y + offset.dy}
                  textAnchor={offset.anchor ?? "start"}
                  className="fill-foreground text-[11.5px] font-medium"
                >
                  {p.name}
                </text>
              )}
            </g>
          );
        })}

        {/* the ring around the picked place glides to the next one */}
        <motion.circle
          r={11}
          fill="none"
          strokeWidth={1.5}
          className="pointer-events-none stroke-primary"
          initial={false}
          animate={{ cx: here.x, cy: here.y }}
          transition={{ duration: live ? 0.5 : 0, ease: DRAW_EASE }}
        />
        {notedAt && noted && noted.id !== focus.id && (
          <circle cx={notedAt.x} cy={notedAt.y} r={8.5} fill="none" strokeWidth={1.2} className="pointer-events-none stroke-foreground" />
        )}
        {/* the slow pulse: one soft ring grows out to the 50 km line and fades */}
        {live && moving && (
          <motion.circle
            key={`pulse-${focus.id}`}
            cx={here.x}
            cy={here.y}
            r={view.kmToPx(RINGS[0])}
            strokeWidth={1.5}
            vectorEffect="non-scaling-stroke"
            className="pointer-events-none fill-primary/10 stroke-primary"
            initial={{ scale: 0.2, opacity: 0 }}
            animate={{ scale: [0.2, 1], opacity: [0.5, 0] }}
            transition={{ duration: 3.6, ease: "easeOut", repeat: Infinity, repeatDelay: 0.4, delay: 0.6 }}
          />
        )}
        <text
          x={here.x + (here.x > view.width * 0.75 ? -16 : 16)}
          y={here.y - 12}
          textAnchor={here.x > view.width * 0.75 ? "end" : "start"}
          className="pointer-events-none fill-foreground text-[12px] font-bold"
        >
          {focus.name}
        </text>
      </g>
    </svg>
      {/* pointer only. the same facts are in the panel under the map for keyboard and screen reader users */}
      {noted && notedAt && (
        <div
          aria-hidden
          className="pointer-events-none absolute z-10 -translate-y-full rounded-lg border bg-popover px-2.5 py-1.5 text-[0.8125rem] leading-tight font-medium whitespace-nowrap text-popover-foreground shadow-md"
          style={{
            // a little higher over the picked place, so its own name stays readable
            top: `calc(${((notedAt.y + EDGE) / (view.height + 2 * EDGE)) * 100}% - ${noted.id === focus.id ? 30 : 14}px)`,
            ...(notedAt.x > view.width / 2
              ? { right: `calc(${(1 - notedAt.x / view.width) * 100}% - 14px)` }
              : { left: `calc(${(notedAt.x / view.width) * 100}% - 14px)` }),
          }}
        >
          <span className="font-semibold">{noted.name}</span>
          <span className="text-muted-foreground"> · </span>
          <span className={notedOpen ? "text-primary" : "text-muted-foreground"}>
            {notedOpen ? plural(notedOpen, "open request") : "no open requests"}
          </span>
          {notedDonors !== undefined && (
            <>
              <span className="text-muted-foreground"> · </span>
              {plural(notedDonors, "donor")}
            </>
          )}
        </div>
      )}
    </div>
  );
}
