"use client";

import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { useEffect, useId, useState } from "react";
import { BORDERS, LAND, RIVERS } from "./bd-geo";
import { LINE_DRAW, LINE_GAP, LINE_START, useHydrated } from "./dot-map";
import Halftone from "./halftone";
import { findPoint, makeProjection, nearestTo, type Region } from "./region";

// the two looks of the hero map: one soft raised shape, or a fine grid of dots
export type MapLook = "softland" | "dots";

interface Props {
  region: Region;
  look: MapLook;
  // the picked place, or nothing while the search says "any"
  focusId?: string;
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

// the drawing box, in map units. the land is wider than the box of the points, and the
// soft shadow under it needs room below. glows and rings that reach the edge fade out there
const BOX = { x: -14, y: -16, w: 508, h: 706 };
const FADE = 14;

// the drop leaves once the first line has been drawn, and takes this long
const DROP_START = LINE_START + LINE_DRAW + 0.1;
const DROP_TIME = 2;

// the note stays this long after a tap, where there is no pointer to leave the dot
const NOTE_MS = 2600;
const DRAW_EASE = [0.45, 0, 0.2, 1] as const;
// how far the soft land leans toward the pointer, in degrees
const TILT = 3.5;

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

// rough size of a printed name, enough to tell if two names would touch
function nameBox(x: number, y: number, name: string, charW: number, end: boolean) {
  const w = name.length * charW;
  return { x1: end ? x - w : x, x2: end ? x : x + w, y1: y - 11, y2: y + 3 };
}

// the country as a real shape, with one dot for each place.
// the picked place gets lines to its three nearest places, and a drop of blood
// travels in from the nearest one
export default function HeroMap({ region, look, focusId, openIds = [], openCounts, donorCounts, moving = true, onPick }: Props) {
  const uid = useId();
  const reduce = useReducedMotion();
  const hydrated = useHydrated();
  const live = hydrated && !reduce;
  const soft = look === "softland";
  const [note, setNote] = useState<{ id: string; byTap: boolean } | null>(null);

  // a note opened by a tap closes by itself
  useEffect(() => {
    if (!note?.byTap) return;
    const timer = window.setTimeout(() => setNote(null), NOTE_MS);
    return () => window.clearTimeout(timer);
  }, [note]);

  // the soft land leans a little toward the pointer. mouse only, and never with reduced motion
  const tiltX = useSpring(useMotionValue(0), { stiffness: 110, damping: 24 });
  const tiltY = useSpring(useMotionValue(0), { stiffness: 110, damping: 24 });
  const canTilt = soft && live;

  const view = makeProjection(region.points);
  const at = (id: string) => {
    const p = findPoint(region, id);
    return p ? view.project(p.lat, p.lon) : null;
  };
  const focus = findPoint(region, focusId);
  const here = focus ? view.project(focus.lat, focus.lon) : null;
  const near = focus ? nearestTo(region, focus.id, 3) : [];
  const nearIds = near.map((n) => n.point.id);
  const from = near[0] ? at(near[0].point.id) : null;

  const label =
    `Map of ${region.name} with one dot for each ${region.unit.one}. ` +
    `${plural(openIds.length, region.unit.one)} with an open request. ` +
    (focus
      ? `${focus.name} is picked. Nearest: ` + near.map((n) => `${n.point.name} ${Math.round(n.km)} km away`).join(", ") + "."
      : `No ${region.unit.one} is picked.`);

  const noted = note ? findPoint(region, note.id) : undefined;
  const notedAt = noted ? view.project(noted.lat, noted.lon) : null;
  const notedOpen = noted ? (openCounts?.[noted.id] ?? (openIds.includes(noted.id) ? 1 : 0)) : 0;
  const notedDonors = noted ? donorCounts?.[noted.id] : undefined;

  // the name of the picked place sits beside it, on the side with more room
  const flip = here ? here.x > view.width * 0.72 : false;
  const focusName = here && focus ? nameBox(here.x + (flip ? -15 : 15), here.y - 11, focus.name, 7.2, flip) : null;

  const fadeY = (FADE / BOX.h) * 100;
  const fadeX = (FADE / BOX.w) * 100;
  const edge =
    `linear-gradient(to bottom, transparent 0, #000 ${fadeY}%, #000 ${100 - fadeY}%, transparent 100%), ` +
    `linear-gradient(to right, transparent 0, #000 ${fadeX}%, #000 ${100 - fadeX}%, transparent 100%)`;

  const glow = `${uid}glow`;
  const clip = `${uid}land`;
  const shade = `${uid}shade`;
  const lift = `${uid}lift`;
  const light = `${uid}light`;
  const halo = { paintOrder: "stroke", stroke: soft ? "var(--map-land-a)" : "var(--background)", strokeWidth: 3.2, strokeLinejoin: "round" } as const;

  return (
    <div
      className="relative"
      style={{ perspective: 1400 }}
      onPointerMove={(e) => {
        if (!canTilt || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        tiltY.set(((e.clientX - r.left) / r.width - 0.5) * 2 * TILT);
        tiltX.set(-((e.clientY - r.top) / r.height - 0.5) * 2 * TILT);
      }}
      onPointerLeave={() => {
        tiltX.set(0);
        tiltY.set(0);
      }}
    >
      <motion.div className="relative" style={canTilt ? { rotateX: tiltX, rotateY: tiltY } : undefined}>
        {!soft && <Halftone box={BOX} hot={openIds.map(at).filter((p) => p !== null)} />}
        <svg
          viewBox={`${BOX.x} ${BOX.y} ${BOX.w} ${BOX.h}`}
          role="img"
          aria-label={label}
          className="relative block h-auto w-full overflow-hidden"
          style={{ maskImage: edge, WebkitMaskImage: edge, maskComposite: "intersect", WebkitMaskComposite: "source-in" }}
        >
          <defs>
            <radialGradient id={glow}>
              <stop offset="0" stopColor="var(--primary)" stopOpacity="var(--map-glow)" />
              <stop offset=".45" stopColor="var(--primary)" stopOpacity="calc(var(--map-glow) * .35)" />
              <stop offset="1" stopColor="var(--primary)" stopOpacity="0" />
            </radialGradient>
            <clipPath id={clip}>
              <path d={LAND} />
            </clipPath>
            {soft && (
              <>
                <linearGradient id={shade} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="var(--map-land-a)" />
                  <stop offset="1" stopColor="var(--map-land-b)" />
                </linearGradient>
                {/* two shadows: a tight one that lifts the edge, a wide soft one under the whole shape */}
                <filter id={lift} x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
                  <feDropShadow dx="0" dy="1.2" stdDeviation=".5" style={{ floodColor: "var(--map-shadow)", floodOpacity: "var(--map-shadow-near)" }} />
                  <feDropShadow dx="0" dy="12" stdDeviation="11" style={{ floodColor: "var(--map-shadow)", floodOpacity: "var(--map-shadow-far)" }} />
                </filter>
                <filter id={light} x="-50%" y="-50%" width="200%" height="200%">
                  <feDropShadow dx="0" dy="0" stdDeviation="1.6" style={{ floodColor: "var(--map-centre)", floodOpacity: "var(--map-centre-glow)" }} />
                </filter>
              </>
            )}
          </defs>

          <g aria-hidden>
            {soft ? (
              <>
                <path d={LAND} fill={`url(#${shade})`} filter={`url(#${lift})`} />
                <g clipPath={`url(#${clip})`} fill="none" strokeLinejoin="round">
                  <path d={BORDERS} strokeWidth={0.6} style={{ stroke: "var(--map-border)" }} />
                  <path d={RIVERS} strokeWidth={1.6} strokeLinecap="round" style={{ stroke: "var(--map-river)" }} />
                </g>
                <path d={LAND} fill="none" strokeWidth={0.8} strokeLinejoin="round" style={{ stroke: "var(--map-rim)" }} />
              </>
            ) : (
              <>
                {/* a breath of the shape under the dots, so the country is there before the canvas paints */}
                <path d={LAND} style={{ fill: "var(--map-half)" }} opacity={0.07} />
                <g clipPath={`url(#${clip})`}>
                  <path d={RIVERS} fill="none" strokeWidth={4.8} strokeLinecap="round" strokeLinejoin="round" className="stroke-background" />
                </g>
              </>
            )}

            {/* a few city names, quiet. a name gives way when the picked place's name needs the room */}
            {region.points.map((p) => {
              const offset = region.labels[p.id];
              if (!offset || p.id === focus?.id) return null;
              const { x, y } = view.project(p.lat, p.lon);
              const end = offset.anchor === "end";
              const box = nameBox(x + offset.dx, y + offset.dy, p.name, 6, end);
              if (focusName && box.x1 < focusName.x2 + 4 && box.x2 > focusName.x1 - 4 && box.y1 < focusName.y2 + 3 && box.y2 > focusName.y1 - 3) return null;
              return (
                <text
                  key={`name-${p.id}`}
                  x={x + offset.dx}
                  y={y + offset.dy}
                  textAnchor={end ? "end" : "start"}
                  className="pointer-events-none fill-muted-foreground text-[13.5px] sm:text-[11px]"
                  style={halo}
                >
                  {p.name}
                </text>
              );
            })}

            {/* open requests glow */}
            {openIds.map((id) => {
              const p = at(id);
              if (!p) return null;
              const r = (soft ? 24 : 21) * (id === focus?.id ? 1.25 : 1);
              return <circle key={`glow-${id}`} cx={p.x} cy={p.y} r={r} fill={`url(#${glow})`} className="pointer-events-none" />;
            })}

            {/* lines to the three nearest places are redrawn when another place is picked */}
            <AnimatePresence initial={false}>
              {here && focus && (
                <motion.g
                  key={live ? focus.id : "still"}
                  className="reveal pointer-events-none"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduce ? 0 : 0.35, ease: "easeOut" }}
                >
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
                          strokeWidth={1.3}
                          strokeLinecap="round"
                          className="stroke-foreground"
                          initial={live ? { pathLength: 0, opacity: 0 } : false}
                          animate={{ pathLength: 1, opacity: 1 }}
                          transition={{ pathLength: { duration: LINE_DRAW, delay, ease: DRAW_EASE }, opacity: { duration: 0.12, delay } }}
                        />
                        {/* a thin ring lands on each near place as its line arrives */}
                        <motion.circle
                          cx={to.x}
                          cy={to.y}
                          r={6.5}
                          fill="none"
                          strokeWidth={1.1}
                          className="stroke-foreground"
                          initial={live ? { opacity: 0 } : false}
                          animate={{ opacity: 1 }}
                          transition={{ duration: 0.3, delay: delay + LINE_DRAW - 0.1, ease: "easeOut" }}
                        />
                      </g>
                    );
                  })}
                </motion.g>
              )}
            </AnimatePresence>

            {/* need: a soft ring breathes out from every place with an open request. css only, off with reduced motion */}
            {live &&
              region.points.map((p, i) => {
                if (p.id === focus?.id || !openIds.includes(p.id)) return null;
                const { x, y } = view.project(p.lat, p.lon);
                return (
                  <circle
                    key={`need-${p.id}`}
                    cx={x}
                    cy={y}
                    r={5}
                    fill="none"
                    strokeWidth={1.4}
                    className="need-ring pointer-events-none stroke-primary"
                    style={{ animationDelay: `${(i % 5) * -0.56}s`, animationPlayState: moving ? "running" : "paused" }}
                  />
                );
              })}

            {/* one dot for each place: red with an open request, ink next to the picked one, quiet otherwise */}
            <g filter={soft ? `url(#${light})` : undefined}>
              {region.points.map((p, i) => {
                const { x, y } = view.project(p.lat, p.lon);
                const isFocus = p.id === focus?.id;
                const open = openIds.includes(p.id);
                const isNear = nearIds.includes(p.id);
                const strong = isFocus || open || isNear;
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
                      r={isFocus ? 4.4 : open ? 3.3 : isNear ? 3.1 : soft ? 2.1 : 2.5}
                      className={`reveal ${isFocus || open ? "fill-primary" : isNear ? "fill-foreground" : ""}`}
                      style={strong ? undefined : { fill: soft ? "var(--map-centre)" : "var(--map-dot)" }}
                      initial={{ opacity: 0, scale: 0.4 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: reduce ? 0 : 0.4, delay: reduce ? 0 : 0.15 + i * 0.012, ease: "easeOut" }}
                    />
                    {/* a bigger invisible circle so the dot is easy to tap */}
                    <circle cx={x} cy={y} r={11} fill="transparent" />
                  </g>
                );
              })}
            </g>

            {here && (
              <>
                {/* the ring around the picked place glides to the next one */}
                <motion.circle
                  r={9.5}
                  fill="none"
                  strokeWidth={1.3}
                  className="pointer-events-none stroke-primary"
                  initial={false}
                  animate={{ cx: here.x, cy: here.y }}
                  transition={{ duration: live ? 0.5 : 0, ease: DRAW_EASE }}
                />
                {/* the slow pulse: one soft ring grows out and fades */}
                {live && moving && (
                  <motion.circle
                    key={`pulse-${focus?.id}`}
                    cx={here.x}
                    cy={here.y}
                    r={36}
                    strokeWidth={1.5}
                    vectorEffect="non-scaling-stroke"
                    className="pointer-events-none fill-primary/10 stroke-primary"
                    initial={{ scale: 0.2, opacity: 0 }}
                    animate={{ scale: [0.2, 1], opacity: [0.5, 0] }}
                    transition={{ duration: 3.6, ease: "easeOut", repeat: Infinity, repeatDelay: 0.4, delay: 0.6 }}
                  />
                )}
              </>
            )}
            {notedAt && noted && noted.id !== focus?.id && (
              <circle cx={notedAt.x} cy={notedAt.y} r={7.5} fill="none" strokeWidth={1.2} className="pointer-events-none stroke-foreground" />
            )}

            {/* the journey: one drop of blood travels in from the nearest place, once for each pick */}
            {live && moving && here && from && focus && (
              <g key={`drop-${focus.id}`} className="pointer-events-none" data-drop>
                <motion.g
                  initial={{ x: from.x, y: from.y, opacity: 0 }}
                  animate={{ x: here.x, y: here.y, opacity: [0, 1, 1, 0] }}
                  transition={{
                    x: { duration: DROP_TIME, delay: DROP_START, ease: "easeInOut" },
                    y: { duration: DROP_TIME, delay: DROP_START, ease: "easeInOut" },
                    opacity: { duration: DROP_TIME, delay: DROP_START, times: [0, 0.08, 0.92, 1], ease: "linear" },
                  }}
                >
                  {/* round end first, the tip trails behind */}
                  <g transform={`rotate(${(Math.atan2(here.y - from.y, here.x - from.x) * 180) / Math.PI - 90})`}>
                    <path
                      d="M0 -7.2C2.7 -3 4.2 -0.9 4.2 1.6A4.2 4.2 0 0 1 -4.2 1.6C-4.2 -0.9 -2.7 -3 0 -7.2Z"
                      strokeWidth={1.1}
                      className="fill-primary"
                      style={{ stroke: soft ? "var(--map-land-a)" : "var(--background)" }}
                    />
                  </g>
                </motion.g>
                {/* a soft flash where it lands */}
                <motion.circle
                  cx={here.x}
                  cy={here.y}
                  r={9}
                  className="fill-primary"
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: [0.4, 2.8], opacity: [0.45, 0] }}
                  transition={{ duration: 0.8, delay: DROP_START + DROP_TIME - 0.12, ease: "easeOut" }}
                />
              </g>
            )}

            {here && focus && (
              <text
                x={here.x + (flip ? -15 : 15)}
                y={here.y - 11}
                textAnchor={flip ? "end" : "start"}
                className="pointer-events-none fill-foreground text-[15px] font-semibold sm:text-[12.5px]"
                style={halo}
              >
                {focus.name}
              </text>
            )}
          </g>
        </svg>
        {/* pointer only. the same facts are in the panel beside the map for keyboard and screen reader users */}
        {noted && notedAt && (
          <div
            aria-hidden
            data-map-note
            className="pointer-events-none absolute z-10 -translate-y-full rounded-lg border bg-popover px-2.5 py-1.5 text-[0.8125rem] leading-tight font-medium whitespace-nowrap text-popover-foreground shadow-md"
            style={{
              // a little higher over the picked place, so its own name stays readable
              top: `calc(${((notedAt.y - BOX.y) / BOX.h) * 100}% - ${noted.id === focus?.id ? 28 : 13}px)`,
              ...(notedAt.x > view.width / 2
                ? { right: `calc(${(1 - (notedAt.x - BOX.x) / BOX.w) * 100}% - 14px)` }
                : { left: `calc(${((notedAt.x - BOX.x) / BOX.w) * 100}% - 14px)` }),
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
      </motion.div>
    </div>
  );
}
