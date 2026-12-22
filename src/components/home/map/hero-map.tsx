"use client";

import { animate, AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { BORDERS, LAND, RIVERS } from "./bd-geo";
import { LINE_DRAW, LINE_GAP, LINE_START, OPEN_WAIT, useHydrated, useOpening } from "./motion";
import { findPoint, makeProjection, nearestTo, type Region } from "./region";
import { loadShapes, type Shapes } from "./shapes";
import type { MapPin, MapRipple } from "./use-map-data";

// the hero map: one soft raised shape of the country, a night map in the dark theme

interface Props {
  region: Region;
  // the picked place, or nothing while the search says "any"
  focusId?: string;
  // ids of the places that have an open request right now
  openIds?: string[];
  // open requests per place id, for the small note that shows on hover or tap
  openCounts?: Record<string, number>;
  // donors per place id. left out of the note when the page does not have it
  donorCounts?: Record<string, number>;
  // colour by blood group: a step from 1 (few donors) to 5 (many) per place id. no entry = plain land
  coverage?: Record<string, number>;
  // the open requests of each place, listed in the note. public facts only
  pins?: Record<string, MapPin[]>;
  // each new entry plays one big soft ripple from its place, once
  ripples?: MapRipple[];
  // false stops the looping rings, for example while the map is off screen
  moving?: boolean;
  onPick?: (id: string) => void;
  // told when the map zooms in to a division and when it comes back
  onZoom?: (zoomed: boolean) => void;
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
// longer when it also lists requests
const NOTE_LONG_MS = 5200;
const DRAW_EASE = [0.45, 0, 0.2, 1] as const;
// how far the soft land leans toward the pointer, in degrees
const TILT = 3.5;

// fill strength of the five coverage steps, few to many
export const COVER_STEPS = [0.14, 0.26, 0.4, 0.54, 0.68];

// zoom: room kept round a division, the closest it goes, and how long the move takes
const ZOOM_PAD = 18;
const ZOOM_MAX = 3;
const ZOOM_TIME = 0.7;
// dots, names and lines grow only a little when the map zooms in
const KEEP = 0.7;
// two fingers have to move this much apart (or together) before the map zooms
const PINCH = 1.25;
// the quiet dots sit in a few groups, so in the dark theme each group can twinkle at its own slow pace
const LIGHTS = 6;

type Box = typeof BOX;

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
const boxText = (b: Box) => `${b.x} ${b.y} ${b.w} ${b.h}`;

// rough size of a printed name, enough to tell if two names would touch
function nameBox(x: number, y: number, name: string, charW: number, end: boolean) {
  const w = name.length * charW;
  return { x1: end ? x - w : x, x2: end ? x : x + w, y1: y - 11, y2: y + 3 };
}

// the view on one division: its box with some room, in the shape of the whole drawing
function fit([x, y, w, h]: [number, number, number, number]): Box {
  const ratio = BOX.w / BOX.h;
  let vw = Math.max(w + ZOOM_PAD * 2, BOX.w / ZOOM_MAX);
  let vh = h + ZOOM_PAD * 2;
  if (vw / vh > ratio) vh = vw / ratio;
  else vw = vh * ratio;
  if (vw >= BOX.w) return BOX;
  const r = (n: number) => Math.round(n * 10) / 10;
  return { x: r(x + w / 2 - vw / 2), y: r(y + h / 2 - vh / 2), w: r(vw), h: r(vh) };
}

// a mark that keeps its size while the map zooms: it is scaled about its own place by --inv, which the zoom sets
function Pin({ x, y, className, children }: { x: number; y: number; className?: string; children: React.ReactNode }) {
  return (
    <g className={className} style={{ transformOrigin: `${x}px ${y}px`, transform: "scale(var(--inv, 1))" }}>
      {children}
    </g>
  );
}

// line widths follow the same rule
const thin = (w: number) => `calc(${w}px * var(--inv, 1))`;

// the country as a real shape, with one dot for each place.
// the picked place gets lines to its three nearest places, and a drop of blood
// travels in from the nearest one
export default function HeroMap({
  region,
  focusId,
  openIds = [],
  openCounts,
  donorCounts,
  coverage,
  pins,
  ripples = [],
  moving = true,
  onPick,
  onZoom,
}: Props) {
  const uid = useId();
  const reduce = useReducedMotion();
  const hydrated = useHydrated();
  const live = hydrated && !reduce;
  const opening = useOpening();
  // lines and the drop wait for the opening to finish
  const wait = opening ? OPEN_WAIT : 0;
  const [note, setNote] = useState<{ id: string; byTap: boolean } | null>(null);
  // the place under a finger, for the short press state
  const [pressed, setPressed] = useState<string | null>(null);
  const [shapes, setShapes] = useState<Shapes | null>(null);
  // the division the map is zoomed to
  const [zoomId, setZoomId] = useState<string | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const shown = useRef<Box>(BOX);
  const fingers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ gap: number; done: boolean } | null>(null);

  const noteLong = Boolean(note && pins?.[note.id]?.length);
  // a note opened by a tap closes by itself
  useEffect(() => {
    if (!note?.byTap) return;
    const timer = window.setTimeout(() => setNote(null), noteLong ? NOTE_LONG_MS : NOTE_MS);
    return () => window.clearTimeout(timer);
  }, [note, noteLong]);

  // the district shapes arrive once the page is idle. until then the map works by its dots
  useEffect(() => {
    let on = true;
    const start = () => void loadShapes().then((s) => on && setShapes(s));
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(start, { timeout: 2500 });
      return () => {
        on = false;
        window.cancelIdleCallback(id);
      };
    }
    const timer = setTimeout(start, 600);
    return () => {
      on = false;
      clearTimeout(timer);
    };
  }, []);

  // the soft land leans a little toward the pointer. mouse only, and never with reduced motion
  const tiltX = useSpring(useMotionValue(0), { stiffness: 110, damping: 24 });
  const tiltY = useSpring(useMotionValue(0), { stiffness: 110, damping: 24 });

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

  const divisionOf = (id?: string | null) =>
    shapes && id ? (Object.keys(shapes.DIVISIONS).find((d) => shapes.DIVISIONS[d].ids.includes(id)) ?? null) : null;
  // a place picked outside the division (in the search, say) brings the whole country back
  if (zoomId && focus && shapes && divisionOf(focus.id) !== zoomId) setZoomId(null);
  const division = zoomId && shapes ? shapes.DIVISIONS[zoomId] : null;
  const target = division ? fit(division.box) : BOX;
  const zoomed = target !== BOX;
  const canTilt = live && !zoomed;

  // the zoom moves the drawing box itself, so the edge fade and the shadows stay where they are.
  // --inv lets dots, names and lines keep close to their size
  const targetText = boxText(target);
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const [x, y, w, h] = targetText.split(" ").map(Number);
    const a = { ...shown.current };
    if (a.x === x && a.y === y && a.w === w) return;
    const put = (t: number) => {
      const b = { x: a.x + (x - a.x) * t, y: a.y + (y - a.y) * t, w: a.w + (w - a.w) * t, h: a.h + (h - a.h) * t };
      shown.current = b;
      el.setAttribute("viewBox", boxText(b));
      el.style.setProperty("--inv", String(Math.pow(b.w / BOX.w, KEEP)));
    };
    if (reduce) {
      put(1);
      return;
    }
    const run = animate(0, 1, { duration: ZOOM_TIME, ease: DRAW_EASE, onUpdate: put });
    return () => run.stop();
  }, [targetText, reduce]);

  useEffect(() => {
    onZoom?.(zoomed);
    if (zoomed) {
      tiltX.set(0);
      tiltY.set(0);
    }
  }, [zoomed, onZoom, tiltX, tiltY]);

  const placeAt = (x: number, y: number) =>
    document.elementFromPoint(x, y)?.closest<SVGElement>("[data-place]")?.dataset.place ?? null;
  // double click or pinch out: zoom to the division of that place. the same division again goes back
  function zoomTo(id: string | null, toggle: boolean) {
    const next = divisionOf(id ?? focus?.id);
    if (!next) return;
    setNote(null);
    setZoomId(toggle && next === zoomId ? null : next);
  }

  const label =
    `Map of ${region.name} with one dot for each ${region.unit.one}. ` +
    `${plural(openIds.length, region.unit.one)} with an open request. ` +
    (focus
      ? `${focus.name} is picked. Nearest: ` + near.map((n) => `${n.point.name} ${Math.round(n.km)} km away`).join(", ") + "."
      : `No ${region.unit.one} is picked.`) +
    (division ? ` Zoomed in on ${division.name} division.` : "");

  const noted = note ? findPoint(region, note.id) : undefined;
  const notedAt = noted ? view.project(noted.lat, noted.lon) : null;
  const notedPins = noted ? (pins?.[noted.id] ?? []) : [];
  const notedOpen = noted ? Math.max(openCounts?.[noted.id] ?? (openIds.includes(noted.id) ? 1 : 0), notedPins.length) : 0;
  const notedDonors = noted ? donorCounts?.[noted.id] : undefined;
  // where the note sits over the drawing, as a share of the box that is on screen
  const noteX = notedAt ? (notedAt.x - target.x) / target.w : 0;
  const noteY = notedAt ? (notedAt.y - target.y) / target.h : 0;

  // the district under the mouse lifts off the land. under a finger it only shows a press
  const liftId = note && !note.byTap ? note.id : pressed;
  const liftPath = liftId && shapes ? shapes.DISTRICTS[liftId] : undefined;
  const rise = live && liftId !== pressed ? -2.6 : 0;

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
  const raise = `${uid}raise`;
  const light = `${uid}light`;
  const halo = { paintOrder: "stroke", stroke: "var(--map-land-a)", strokeWidth: 3.2, strokeLinejoin: "round" } as const;

  // what a place answers to, on its shape and on its dot alike
  const hit = (id: string) => ({
    "data-place": id,
    onClick: () => {
      onPick?.(id);
      setNote((n) => (n && !n.byTap ? n : { id, byTap: true }));
    },
    onPointerEnter: (e: React.PointerEvent) => {
      if (e.pointerType === "mouse") setNote({ id, byTap: false });
    },
    onPointerLeave: (e: React.PointerEvent) => {
      if (e.pointerType === "mouse") setNote((n) => (n?.byTap ? n : null));
      else setPressed(null);
    },
    onPointerDown: (e: React.PointerEvent) => {
      if (e.pointerType !== "mouse") setPressed(id);
    },
    onPointerUp: () => setPressed(null),
    onPointerCancel: () => setPressed(null),
    className: onPick ? "cursor-pointer" : undefined,
  });

  const dots = region.points.map((p, i) => {
    const { x, y } = view.project(p.lat, p.lon);
    const isFocus = p.id === focus?.id;
    const open = openIds.includes(p.id);
    const isNear = nearIds.includes(p.id);
    return { p, x, y, isFocus, open, isNear, strong: isFocus || open || isNear, group: i % LIGHTS };
  });

  return (
    <div
      className="relative"
      style={{ perspective: 1400, touchAction: "pan-y" }}
      onPointerMove={(e) => {
        if (e.pointerType === "touch") {
          if (!fingers.current.has(e.pointerId)) return;
          fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
          const [a, b] = [...fingers.current.values()];
          if (!b || !pinch.current || pinch.current.done) return;
          const by = Math.hypot(a.x - b.x, a.y - b.y) / pinch.current.gap;
          if (by > PINCH) {
            pinch.current.done = true;
            zoomTo(placeAt((a.x + b.x) / 2, (a.y + b.y) / 2), false);
          } else if (by < 1 / PINCH) {
            pinch.current.done = true;
            setZoomId(null);
          }
          return;
        }
        if (!canTilt || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        tiltY.set(((e.clientX - r.left) / r.width - 0.5) * 2 * TILT);
        tiltX.set(-((e.clientY - r.top) / r.height - 0.5) * 2 * TILT);
      }}
      onPointerDown={(e) => {
        if (e.pointerType !== "touch") return;
        fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        const [a, b] = [...fingers.current.values()];
        if (b) {
          pinch.current = { gap: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)), done: false };
          setPressed(null);
        }
      }}
      onPointerUp={(e) => {
        fingers.current.delete(e.pointerId);
        pinch.current = null;
      }}
      onPointerCancel={(e) => {
        fingers.current.delete(e.pointerId);
        pinch.current = null;
      }}
      onPointerLeave={() => {
        tiltX.set(0);
        tiltY.set(0);
      }}
    >
      <motion.div className="relative" style={canTilt ? { rotateX: tiltX, rotateY: tiltY } : undefined}>
        <svg
          ref={svg}
          viewBox={boxText(BOX)}
          role="img"
          aria-label={label}
          data-cover={coverage ? "" : undefined}
          data-zoom={division ? division.name : undefined}
          className={`hero-map relative block h-auto w-full overflow-hidden select-none ${opening ? "map-opening" : ""}`}
          style={{ maskImage: edge, WebkitMaskImage: edge, maskComposite: "intersect", WebkitMaskComposite: "source-in" }}
          onDoubleClick={(e) => zoomTo((e.target as Element).closest<SVGElement>("[data-place]")?.dataset.place ?? null, true)}
          onPointerLeave={() => setNote((n) => (n?.byTap ? n : null))}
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
            <linearGradient id={shade} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="var(--map-land-a)" />
              <stop offset="1" stopColor="var(--map-land-b)" />
            </linearGradient>
            {/* two shadows: a tight one that lifts the edge, a wide soft one under the whole shape */}
            <filter id={lift} x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
              <feDropShadow dx="0" dy="1.2" stdDeviation=".5" style={{ floodColor: "var(--map-shadow)", floodOpacity: "var(--map-shadow-near)" }} />
              <feDropShadow dx="0" dy="12" stdDeviation="11" style={{ floodColor: "var(--map-shadow)", floodOpacity: "var(--map-shadow-far)" }} />
            </filter>
            {/* the shadow under one lifted district */}
            <filter id={raise} x="-30%" y="-30%" width="160%" height="170%" colorInterpolationFilters="sRGB">
              <feDropShadow dx="0" dy="3.2" stdDeviation="2.4" style={{ floodColor: "var(--map-shadow)", floodOpacity: "var(--map-shadow-lift)" }} />
            </filter>
            <filter id={light} x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="0" dy="0" stdDeviation="1.6" style={{ floodColor: "var(--map-centre)", floodOpacity: "var(--map-centre-glow)" }} />
            </filter>
          </defs>

          <g aria-hidden>
            <g className="map-open-land">
              <path d={LAND} fill={`url(#${shade})`} filter={`url(#${lift})`} />
              <g clipPath={`url(#${clip})`} fill="none" strokeLinejoin="round">
                {/* colour by blood group: more donors, deeper green */}
                {shapes &&
                  region.points.map((p) => {
                    const step = Math.min(5, Math.max(0, Math.round(coverage?.[p.id] ?? 0)));
                    return (
                      <path
                        key={`cover-${p.id}`}
                        d={shapes.DISTRICTS[p.id]}
                        data-step={step || undefined}
                        className="map-cover"
                        style={{ fill: "var(--map-cover)", fillOpacity: step ? COVER_STEPS[step - 1] : 0 }}
                      />
                    );
                  })}
                {/* the picked district, as a faint red shape */}
                {shapes && focus && shapes.DISTRICTS[focus.id] && (
                  <path d={shapes.DISTRICTS[focus.id]} className="fill-primary/[0.07] stroke-primary/40" style={{ strokeWidth: thin(0.8) }} />
                )}
                <path d={BORDERS} style={{ stroke: "var(--map-border)", strokeWidth: thin(0.6) }} />
                <path d={RIVERS} strokeLinecap="round" style={{ stroke: "var(--map-river)", strokeWidth: thin(1.6) }} />
                {/* every district answers to the pointer over its whole shape */}
                {shapes && region.points.map((p) => <path key={`area-${p.id}`} d={shapes.DISTRICTS[p.id]} fill="transparent" {...hit(p.id)} />)}
              </g>
              <path d={LAND} fill="none" strokeLinejoin="round" style={{ stroke: "var(--map-rim)", strokeWidth: thin(0.8) }} />
            </g>
            {/* the opening: the outline is drawn first, then it gives way to the land */}
            {opening && <path d={LAND} pathLength={1} fill="none" strokeWidth={1.1} strokeLinejoin="round" className="map-open-line stroke-foreground" />}

            {/* the district under the pointer rises off the land */}
            <AnimatePresence>
              {liftId && liftPath && (
                <motion.g
                  key={liftId}
                  data-lift={liftId}
                  className="pointer-events-none"
                  filter={`url(#${raise})`}
                  initial={{ opacity: 0, y: 0 }}
                  animate={{ opacity: 1, y: rise }}
                  exit={{ opacity: 0, y: 0 }}
                  transition={{ duration: reduce ? 0 : 0.2, ease: "easeOut" }}
                >
                  <g clipPath={`url(#${clip})`}>
                    <path d={liftPath} style={{ fill: "var(--map-land-a)" }} />
                    <path d={liftPath} strokeLinejoin="round" className="fill-primary/[0.13] stroke-primary/55" style={{ strokeWidth: thin(0.9) }} />
                  </g>
                </motion.g>
              )}
            </AnimatePresence>

            {/* open requests glow. in the opening they light one by one */}
            {openIds.map((id, i) => {
              const p = at(id);
              if (!p) return null;
              const r = 24 * (id === focus?.id ? 1.25 : 1);
              return (
                <Pin key={`glow-${id}`} x={p.x} y={p.y} className="pointer-events-none">
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={r}
                    fill={`url(#${glow})`}
                    className="map-open-glow"
                    style={{ animationDelay: `${(0.95 + i * Math.min(0.09, 0.55 / openIds.length)).toFixed(2)}s` }}
                  />
                </Pin>
              );
            })}

            <g className="map-open-top">
              {/* a few city names, quiet. a name gives way when the picked place's name needs the room */}
              {region.points.map((p) => {
                const offset = region.labels[p.id];
                if (!offset || p.id === focus?.id) return null;
                const { x, y } = view.project(p.lat, p.lon);
                const end = offset.anchor === "end";
                const box = nameBox(x + offset.dx, y + offset.dy, p.name, 6, end);
                if (focusName && box.x1 < focusName.x2 + 4 && box.x2 > focusName.x1 - 4 && box.y1 < focusName.y2 + 3 && box.y2 > focusName.y1 - 3) return null;
                return (
                  <Pin key={`name-${p.id}`} x={x} y={y}>
                    <text
                      x={x + offset.dx}
                      y={y + offset.dy}
                      textAnchor={end ? "end" : "start"}
                      className="pointer-events-none fill-muted-foreground text-[13.5px] sm:text-[11px]"
                      style={halo}
                    >
                      {p.name}
                    </text>
                  </Pin>
                );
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
                      const delay = wait + LINE_START + i * LINE_GAP;
                      return (
                        <g key={n.point.id}>
                          <motion.line
                            x1={here.x}
                            y1={here.y}
                            x2={to.x}
                            y2={to.y}
                            strokeLinecap="round"
                            className="stroke-foreground"
                            style={{ strokeWidth: thin(1.3) }}
                            initial={live ? { pathLength: 0, opacity: 0 } : false}
                            animate={{ pathLength: 1, opacity: 1 }}
                            transition={{ pathLength: { duration: LINE_DRAW, delay, ease: DRAW_EASE }, opacity: { duration: 0.12, delay } }}
                          />
                          {/* a thin ring lands on each near place as its line arrives */}
                          <Pin x={to.x} y={to.y}>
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
                          </Pin>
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
                    <Pin key={`need-${p.id}`} x={x} y={y}>
                      <circle
                        cx={x}
                        cy={y}
                        r={5}
                        fill="none"
                        strokeWidth={1.4}
                        className="need-ring pointer-events-none stroke-primary"
                        style={{ animationDelay: `${(i % 5) * -0.56}s`, animationPlayState: moving ? "running" : "paused" }}
                      />
                    </Pin>
                  );
                })}
            </g>

            {/* one dot for each place: red with an open request, ink next to the picked one, quiet otherwise */}
            <g className="map-open-dots pointer-events-none">
              {[...Array(LIGHTS + 1).keys()].map((g) => (
                <g
                  key={g}
                  filter={`url(#${light})`}
                  // the last group holds the strong dots, which stay steady
                  className={g < LIGHTS ? "map-lights" : undefined}
                  style={
                    g < LIGHTS
                      ? { animationDuration: `${4 + ((g * 7) % LIGHTS) * 0.6}s`, animationDelay: `${-g * 2.9}s`, animationPlayState: moving ? "running" : "paused" }
                      : undefined
                  }
                >
                  {dots.map((d) =>
                    (d.strong ? LIGHTS : d.group) !== g ? null : (
                      <Pin key={d.p.id} x={d.x} y={d.y}>
                        <circle
                          cx={d.x}
                          cy={d.y}
                          r={d.isFocus ? 4.4 : d.open ? 3.3 : d.isNear ? 3.1 : 2.1}
                          className={d.isFocus || d.open ? "fill-primary" : d.isNear ? "fill-foreground" : undefined}
                          style={d.strong ? undefined : { fill: "var(--map-centre)" }}
                        />
                      </Pin>
                    )
                  )}
                </g>
              ))}
            </g>

            <g className="map-open-top">
              {here && (
                <>
                  {/* the ring around the picked place glides to the next one */}
                  <Pin x={here.x} y={here.y}>
                    <motion.circle
                      r={9.5}
                      fill="none"
                      strokeWidth={1.3}
                      className="pointer-events-none stroke-primary"
                      initial={false}
                      animate={{ cx: here.x, cy: here.y }}
                      transition={{ duration: live ? 0.5 : 0, ease: DRAW_EASE }}
                    />
                  </Pin>
                  {/* the slow pulse: one soft ring grows out and fades */}
                  {live && moving && (
                    <Pin x={here.x} y={here.y}>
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
                        transition={{ duration: 3.6, ease: "easeOut", repeat: Infinity, repeatDelay: 0.4, delay: wait + 0.6 }}
                      />
                    </Pin>
                  )}
                </>
              )}
              {notedAt && noted && noted.id !== focus?.id && (
                <Pin x={notedAt.x} y={notedAt.y}>
                  <circle cx={notedAt.x} cy={notedAt.y} r={7.5} fill="none" strokeWidth={1.2} className="pointer-events-none stroke-foreground" />
                </Pin>
              )}

              {/* the journey: one drop of blood travels in from the nearest place, once for each pick */}
              {live && moving && here && from && focus && (
                <g key={`drop-${focus.id}`} className="pointer-events-none" data-drop>
                  <motion.g
                    initial={{ x: from.x, y: from.y, opacity: 0 }}
                    animate={{ x: here.x, y: here.y, opacity: [0, 1, 1, 0] }}
                    transition={{
                      x: { duration: DROP_TIME, delay: wait + DROP_START, ease: "easeInOut" },
                      y: { duration: DROP_TIME, delay: wait + DROP_START, ease: "easeInOut" },
                      opacity: { duration: DROP_TIME, delay: wait + DROP_START, times: [0, 0.08, 0.92, 1], ease: "linear" },
                    }}
                  >
                    {/* round end first, the tip trails behind */}
                    <g style={{ transform: "scale(var(--inv, 1))" }}>
                      <g transform={`rotate(${(Math.atan2(here.y - from.y, here.x - from.x) * 180) / Math.PI - 90})`}>
                        <path
                          d="M0 -7.2C2.7 -3 4.2 -0.9 4.2 1.6A4.2 4.2 0 0 1 -4.2 1.6C-4.2 -0.9 -2.7 -3 0 -7.2Z"
                          strokeWidth={1.1}
                          className="fill-primary"
                          style={{ stroke: "var(--map-land-a)" }}
                        />
                      </g>
                    </g>
                  </motion.g>
                  {/* a soft flash where it lands */}
                  <Pin x={here.x} y={here.y}>
                    <motion.circle
                      cx={here.x}
                      cy={here.y}
                      r={9}
                      className="fill-primary"
                      initial={{ scale: 0.4, opacity: 0 }}
                      animate={{ scale: [0.4, 2.8], opacity: [0.45, 0] }}
                      transition={{ duration: 0.8, delay: wait + DROP_START + DROP_TIME - 0.12, ease: "easeOut" }}
                    />
                  </Pin>
                </g>
              )}

              {here && focus && (
                <Pin x={here.x} y={here.y}>
                  <text
                    x={here.x + (flip ? -15 : 15)}
                    y={here.y - 11}
                    textAnchor={flip ? "end" : "start"}
                    className="pointer-events-none fill-foreground text-[15px] font-semibold sm:text-[12.5px]"
                    style={halo}
                  >
                    {focus.name}
                  </text>
                </Pin>
              )}
            </g>

            {/* a new request: one big soft ripple from its district, two rings, once.
                with reduced motion it is a still ring that shows for a moment */}
            {ripples.map((r) => {
              const p = at(r.districtId);
              return p ? (
                <Pin key={r.id} x={p.x} y={p.y} className="pointer-events-none">
                  <circle cx={p.x} cy={p.y} r={78} data-ripple={r.districtId} className="map-ripple fill-primary/10 stroke-primary" />
                  <circle cx={p.x} cy={p.y} r={78} className="map-ripple map-ripple-late fill-primary/10 stroke-primary" />
                </Pin>
              ) : null;
            })}

            {/* a bigger invisible circle on each dot, so small districts are easy to hit too */}
            {dots.map((d) => (
              <Pin key={`hit-${d.p.id}`} x={d.x} y={d.y}>
                <circle cx={d.x} cy={d.y} r={11} fill="transparent" {...hit(d.p.id)} />
              </Pin>
            ))}
          </g>
        </svg>
        {division && (
          <p className="absolute top-2 right-2 z-10 flex items-center gap-2.5 text-sm">
            <span className="rounded-md bg-background/85 px-1.5 py-0.5 text-muted-foreground">{division.name} division</span>
            <button
              type="button"
              onClick={() => setZoomId(null)}
              className="min-h-9 rounded-full border bg-card px-3.5 font-medium text-foreground shadow-sm outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
            >
              Whole country
            </button>
          </p>
        )}
        {/* pointer only. the same facts are in the panel beside the map for keyboard and screen reader users */}
        {noted && notedAt && (
          <div
            aria-hidden
            data-map-note
            className="pointer-events-none absolute z-10 max-w-[min(16rem,60vw)] rounded-lg border bg-popover px-2.5 py-1.5 text-[0.8125rem] leading-tight font-medium text-popover-foreground shadow-md"
            style={{
              // a little higher over the picked place, so its own name stays readable
              top: `calc(${noteY * 100}% - ${noted.id === focus?.id ? 28 : 13}px)`,
              // near a side it hangs from that side, in the middle it sits centred, so it never leaves the map
              ...(noteX > 0.62
                ? { right: `calc(${(1 - noteX) * 100}% - 14px)`, transform: "translateY(-100%)" }
                : noteX < 0.38
                  ? { left: `calc(${noteX * 100}% - 14px)`, transform: "translateY(-100%)" }
                  : { left: `${noteX * 100}%`, transform: "translate(-50%, -100%)" }),
            }}
          >
            <p className="whitespace-nowrap">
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
            </p>
            {/* the first requests there: group, hospital, when. no names */}
            {notedPins.length > 0 && (
              <ul data-map-requests className="mt-1.5 space-y-1 border-t pt-1.5 font-normal">
                {notedPins.slice(0, 2).map((r) => (
                  <li key={r.id} className="flex gap-1.5">
                    <span className="shrink-0 font-semibold">{r.bloodGroup}</span>
                    <span className="min-w-0 truncate text-muted-foreground">{r.hospitalName}</span>
                    {r.when && <span className="shrink-0 whitespace-nowrap">{r.when}</span>}
                  </li>
                ))}
                {notedOpen > 2 && <li className="text-muted-foreground">+{notedOpen - 2} more</li>}
              </ul>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
}
