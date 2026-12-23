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
  // the open requests of each place: one small glow each, at its upazila when the pin names one, and the list in the note.
  // public facts only. before this arrives, the places in openIds glow at their centres
  pins?: Record<string, MapPin[]>;
  // each new entry plays one big soft ripple from its place, once
  ripples?: MapRipple[];
  // where the drop of blood starts. local: the picked place has the donors itself, so there is no journey, only a
  // short pulse. fromId null: no place has them, so no drop. null: not known yet, the drop waits.
  // left out, the drop comes from the nearest place
  drop?: { local: boolean; fromId: string | null } | null;
  // the tour: the district of the nearest donor of the stop's group. a small drop flies from there to the patient's
  // district on a curve and leaves a fading trail, then the lines and the rest arrive. left out (or the same place): no flight
  flightFrom?: string | null;
  // districts where a request got a donor lately: a soft green fill and edge (an open request there wins: red)
  matchedIds?: string[];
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
// the tour's flight from stop to stop, in seconds
const FLIGHT_S = 1;

// the flight's curve: a quadratic bend to the upper side of the straight line, sampled for the drop's keyframes
function flightPath(a: { x: number; y: number }, b: { x: number; y: number }) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  // the normal that points up the drawing, a fifth of the distance out
  let nx = -dy / len;
  let ny = dx / len;
  if (ny > 0) [nx, ny] = [-nx, -ny];
  const c = { x: (a.x + b.x) / 2 + nx * len * 0.22, y: (a.y + b.y) / 2 + ny * len * 0.22 };
  const at = (t: number) => ({
    x: (1 - t) ** 2 * a.x + 2 * (1 - t) * t * c.x + t ** 2 * b.x,
    y: (1 - t) ** 2 * a.y + 2 * (1 - t) * t * c.y + t ** 2 * b.y,
  });
  const turn = (t: number) => {
    const tx = 2 * (1 - t) * (c.x - a.x) + 2 * t * (b.x - c.x);
    const ty = 2 * (1 - t) * (c.y - a.y) + 2 * t * (b.y - c.y);
    return (Math.atan2(ty, tx) * 180) / Math.PI - 90;
  };
  const ts = Array.from({ length: 17 }, (_, i) => i / 16);
  return { d: `M${a.x} ${a.y}Q${c.x} ${c.y} ${b.x} ${b.y}`, xs: ts.map((t) => at(t).x), ys: ts.map((t) => at(t).y), turns: ts.map(turn), ts };
}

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
// one glow for each open request: how big by need, how far two in the same upazila sit apart, how long the glide
// from the district centre takes once the upazila points have arrived, how long a glow takes to come and go,
// and how close "the same spot" is for the card
const GLOW_R: Record<string, number> = { critical: 16, urgent: 14 };
const GLOW_R_QUIET = 12;
const GLOW_APART = 4;
const GLOW_GLIDE = 0.9;
const GLOW_FADE = 0.6;
const SPOT_NEAR = 7;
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
  drop,
  flightFrom,
  matchedIds = [],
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
  const openWait = opening ? OPEN_WAIT : 0;
  // pin: the note is about one request glow, not the whole place
  const [note, setNote] = useState<{ id: string; byTap: boolean; pin?: string } | null>(null);
  // the place under a finger, for the short press state
  const [pressed, setPressed] = useState<string | null>(null);
  const [shapes, setShapes] = useState<Shapes | null>(null);
  // true once the shapes are here, or will not come
  const [settled, setSettled] = useState(false);
  // the division the map is zoomed to
  const [zoomId, setZoomId] = useState<string | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const shown = useRef<Box>(BOX);
  const fingers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ gap: number; done: boolean } | null>(null);

  const noteLong = Boolean(note && (note.pin || pins?.[note.id]?.length));
  // a note opened by a tap closes by itself
  useEffect(() => {
    if (!note?.byTap) return;
    const timer = window.setTimeout(() => setNote(null), noteLong ? NOTE_LONG_MS : NOTE_MS);
    return () => window.clearTimeout(timer);
  }, [note, noteLong]);

  // the district shapes arrive once the page is idle. until then the map works by its dots
  useEffect(() => {
    let on = true;
    const start = () =>
      void loadShapes()
        .then((s) => on && setShapes(s))
        .catch(() => undefined)
        .finally(() => on && setSettled(true));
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
  // the drop: from the place the page names, or from the nearest one. a local drop has no journey
  const fromId = drop === undefined ? near[0]?.point.id : drop && !drop.local ? (drop.fromId ?? undefined) : undefined;
  const from = fromId && fromId !== focus?.id ? at(fromId) : null;
  // its start gets its own faint line when it is not one of the three nearest
  const fromFar = Boolean(from && fromId && !nearIds.includes(fromId));
  // red means blood is needed there right now, and nothing else. the ring, the pulse and the flash of the picked
  // place are red only when it has an open request, and ink otherwise
  const needHere = Boolean(focus && openIds.includes(focus.id));
  // a tour hop: the flight goes first, everything that marks the new place waits for it
  const flyFrom = live && moving && here && flightFrom && flightFrom !== focus?.id ? at(flightFrom) : null;
  const flight = flyFrom && here ? flightPath(flyFrom, here) : null;
  const wait = openWait + (flight ? FLIGHT_S : 0);
  const tone = needHere ? "stroke-primary" : "stroke-foreground";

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

  // one spot for each open request: its upazila's point once the points are here, else the district centre.
  // requests that share a point sit a few units apart, always the same way
  const spots: { pin: MapPin; placeId: string; x: number; y: number; placed: boolean }[] = [];
  for (const [placeId, list] of Object.entries(pins ?? {})) {
    const centre = at(placeId);
    if (!centre) continue;
    const taken: Record<string, number> = {};
    for (const pin of list) {
      const point = pin.upazilaId ? shapes?.UPAZILAS[pin.upazilaId] : undefined;
      const key = point && pin.upazilaId ? pin.upazilaId : "centre";
      const n = (taken[key] = (taken[key] ?? -1) + 1);
      const step = n ? Math.min(GLOW_APART, 2.6 + n * 0.35) : 0;
      const base = point ? { x: point[0], y: point[1] } : centre;
      spots.push({
        pin,
        placeId,
        x: Math.round((base.x + Math.cos(n * 2.4) * step) * 10) / 10,
        y: Math.round((base.y + Math.sin(n * 2.4) * step) * 10) / 10,
        placed: Boolean(point),
      });
    }
  }
  const notedSpot = note?.pin ? spots.find((s) => s.pin.id === note.pin) : undefined;
  // the card of a glow lists that request first, then any others right beside it
  const spotPins = notedSpot
    ? [notedSpot, ...spots.filter((s) => s !== notedSpot && Math.hypot(s.x - notedSpot.x, s.y - notedSpot.y) <= SPOT_NEAR)].map((s) => s.pin)
    : [];

  const noted = note ? findPoint(region, note.id) : undefined;
  const notedAt = notedSpot ?? (noted ? view.project(noted.lat, noted.lon) : null);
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
  // with a pin, the note is the card of that one request
  const hit = (id: string, pin?: string) => ({
    "data-place": id,
    onClick: () => {
      onPick?.(id);
      setNote((n) => (n && !n.byTap ? n : { id, byTap: true, pin }));
    },
    onPointerEnter: (e: React.PointerEvent) => {
      if (e.pointerType === "mouse") setNote({ id, byTap: false, pin });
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
    // the red is carried by the request glows at their upazilas, so a district centre stays neutral
    return { p, x, y, isFocus, open, isNear, strong: isFocus || isNear, group: i % LIGHTS };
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
          id="map"
          tabIndex={-1}
          role="img"
          aria-label={label}
          data-cover={coverage ? "" : undefined}
          data-zoom={division ? division.name : undefined}
          className={`hero-map relative block h-auto w-full scroll-mt-20 overflow-hidden outline-none select-none ${opening ? "map-opening" : ""}`}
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
                {/* need and help: red where a request is open, green where one got a donor in the last 48h (red wins).
                    left out while the blood group colours are on, so the two greens never mix */}
                {shapes &&
                  !coverage &&
                  region.points.map((p) => {
                    const tone = openIds.includes(p.id) ? "need" : matchedIds.includes(p.id) ? "matched" : null;
                    return tone ? <path key={`state-${p.id}`} d={shapes.DISTRICTS[p.id]} data-map-state={tone} className={`map-state map-state-${tone}`} style={{ strokeWidth: thin(0.9) }} /> : null;
                  })}
                {/* the picked district, as a faint ink shape */}
                {shapes && focus && shapes.DISTRICTS[focus.id] && (
                  <path d={shapes.DISTRICTS[focus.id]} className="fill-foreground/[0.05] stroke-foreground/40" style={{ strokeWidth: thin(0.8) }} />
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
                    <path d={liftPath} strokeLinejoin="round" className="fill-foreground/[0.07] stroke-foreground/50" style={{ strokeWidth: thin(0.9) }} />
                  </g>
                </motion.g>
              )}
            </AnimatePresence>

            {/* open requests glow, one small glow each. in the opening they light one by one.
                a glow starts on its district centre and glides to its upazila when the points arrive.
                a request that is gone at the next refresh fades out, a new one fades in */}
            <AnimatePresence initial={false}>
              {spots.map((s, i) => {
                // with reduced motion nothing travels: the glow waits for its point and shows there
                if (reduce && s.pin.upazilaId && !settled) return null;
                const need = s.pin.urgency ?? "";
                const delay = `${(0.95 + i * Math.min(0.09, 0.55 / spots.length)).toFixed(2)}s`;
                const fade = { duration: reduce ? 0 : GLOW_FADE, ease: "easeOut" } as const;
                return (
                  <motion.g
                    key={`glow-${s.pin.id}`}
                    data-glow={s.pin.id}
                    className="pointer-events-none"
                    initial={{ opacity: 0, x: s.x, y: s.y }}
                    animate={{ opacity: 1, x: s.x, y: s.y }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: live ? GLOW_GLIDE : 0, ease: DRAW_EASE, opacity: fade }}
                  >
                    <g style={{ transform: "scale(var(--inv, 1))" }}>
                      <circle r={GLOW_R[need] ?? GLOW_R_QUIET} fill={`url(#${glow})`} className="map-open-glow" style={{ animationDelay: delay }} />
                      {/* away from the centre dot the request has a small dot of its own */}
                      {s.placed && (
                        <circle r={1.9} strokeWidth={0.7} className="map-open-glow fill-primary" style={{ stroke: "var(--map-land-a)", animationDelay: delay }} />
                      )}
                      {/* need: a soft ring breathes out, only where the need is urgent or critical. css only, off with reduced motion */}
                      {live && GLOW_R[need] && (s.placed || s.placeId !== focus?.id) && (
                        <g className="map-open-top">
                          <circle
                            r={s.placed ? 3.6 : 5}
                            fill="none"
                            strokeWidth={1.3}
                            className="need-ring stroke-primary"
                            style={{ animationDelay: `${(i % 5) * -0.56}s`, animationPlayState: moving ? "running" : "paused" }}
                          />
                        </g>
                      )}
                    </g>
                  </motion.g>
                );
              })}
            </AnimatePresence>
            {/* until the requests are known, the places the page already knows about glow at their centres */}
            {!pins &&
              openIds.map((id, i) => {
                const p = at(id);
                return p ? (
                  <Pin key={`glow-${id}`} x={p.x} y={p.y} className="pointer-events-none">
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={GLOW_R.urgent}
                      fill={`url(#${glow})`}
                      className="map-open-glow"
                      style={{ animationDelay: `${(0.95 + i * Math.min(0.09, 0.55 / openIds.length)).toFixed(2)}s` }}
                    />
                  </Pin>
                ) : null;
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
                    {/* the drop's start, when it is farther than the three nearest: a faint dotted line and a ring, in ink */}
                    {from && fromFar && (
                      <motion.g
                        key={fromId}
                        data-drop-from={fromId}
                        initial={live ? { opacity: 0 } : false}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.4, delay: wait + LINE_START, ease: "easeOut" }}
                      >
                        <line
                          x1={here.x}
                          y1={here.y}
                          x2={from.x}
                          y2={from.y}
                          strokeLinecap="round"
                          className="stroke-foreground/70"
                          style={{ strokeWidth: thin(1.2), strokeDasharray: `${thin(0.1)} ${thin(4)}` }}
                        />
                        <Pin x={from.x} y={from.y}>
                          <circle cx={from.x} cy={from.y} r={6.5} fill="none" strokeWidth={1.1} className="stroke-foreground" />
                        </Pin>
                      </motion.g>
                    )}
                  </motion.g>
                )}
              </AnimatePresence>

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
                          r={d.isFocus ? 4.4 : d.isNear ? 3.1 : 2.1}
                          className={d.isFocus || d.isNear ? "fill-foreground" : undefined}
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
                      className={`pointer-events-none ${tone}`}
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
                        className={`pointer-events-none ${needHere ? "fill-primary/10" : "fill-foreground/[0.06]"} ${tone}`}
                        initial={{ scale: 0.2, opacity: 0 }}
                        animate={{ scale: [0.2, 1], opacity: [0.5, 0] }}
                        transition={{ duration: 3.6, ease: "easeOut", repeat: Infinity, repeatDelay: 0.4, delay: wait + 0.6 }}
                      />
                    </Pin>
                  )}
                </>
              )}
              {notedAt && noted && (notedSpot || noted.id !== focus?.id) && (
                <Pin x={notedAt.x} y={notedAt.y}>
                  <circle cx={notedAt.x} cy={notedAt.y} r={notedSpot ? 5.5 : 7.5} fill="none" strokeWidth={1.2} className="pointer-events-none stroke-foreground" />
                </Pin>
              )}

              {/* the tour's hop: a small drop flies on a curve from the last stop, its trail draws behind it and fades */}
              {flight && focus && (
                <g key={`flight-${flightFrom}-${focus.id}`} className="pointer-events-none" data-flight={`${flightFrom}-${focus.id}`}>
                  <motion.path
                    d={flight.d}
                    fill="none"
                    strokeWidth={1.6}
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                    className="stroke-primary"
                    initial={{ pathLength: 0, opacity: 0.6 }}
                    animate={{ pathLength: 1, opacity: [0.6, 0.6, 0] }}
                    transition={{
                      pathLength: { duration: FLIGHT_S, ease: "easeInOut" },
                      opacity: { duration: FLIGHT_S + 1.2, times: [0, 0.45, 1], ease: "easeOut" },
                    }}
                  />
                  <motion.g
                    initial={{ x: flight.xs[0], y: flight.ys[0], opacity: 0 }}
                    animate={{ x: flight.xs, y: flight.ys, opacity: [0, 1, 1, 0] }}
                    transition={{
                      x: { duration: FLIGHT_S, ease: "easeInOut", times: flight.ts },
                      y: { duration: FLIGHT_S, ease: "easeInOut", times: flight.ts },
                      opacity: { duration: FLIGHT_S + 0.15, times: [0, 0.1, 0.85, 1], ease: "linear" },
                    }}
                  >
                    <g style={{ transform: "scale(var(--inv, 1))" }}>
                      <motion.g
                        initial={{ rotate: flight.turns[0] }}
                        animate={{ rotate: flight.turns }}
                        transition={{ duration: FLIGHT_S, ease: "easeInOut", times: flight.ts }}
                      >
                        <path
                          d="M0 -6.2C2.3 -2.6 3.6 -0.8 3.6 1.4A3.6 3.6 0 0 1 -3.6 1.4C-3.6 -0.8 -2.3 -2.6 0 -6.2Z"
                          strokeWidth={1}
                          className="fill-primary"
                          style={{ stroke: "var(--map-land-a)" }}
                        />
                      </motion.g>
                    </g>
                  </motion.g>
                </g>
              )}

              {/* the journey: one drop of blood travels in from the nearest place, once for each pick */}
              {live && moving && here && from && focus && !flight && (
                <g key={`drop-${focus.id}-${fromId}`} className="pointer-events-none" data-drop={fromId}>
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
                      className={needHere ? "fill-primary" : "fill-foreground"}
                      initial={{ scale: 0.4, opacity: 0 }}
                      animate={{ scale: [0.4, 2.8], opacity: [0.45, 0] }}
                      transition={{ duration: 0.8, delay: wait + DROP_START + DROP_TIME - 0.12, ease: "easeOut" }}
                    />
                  </Pin>
                </g>
              )}

              {/* donors of the group are in the picked place itself: no journey, two short soft rings there, once */}
              {live && moving && here && focus && drop?.local && (
                <Pin key={`local-${focus.id}`} x={here.x} y={here.y} className="pointer-events-none">
                  {[0, 0.32].map((late) => (
                    <motion.circle
                      key={late}
                      data-drop-local={late ? undefined : focus.id}
                      cx={here.x}
                      cy={here.y}
                      r={17}
                      strokeWidth={1.2}
                      className={needHere ? "fill-primary/15 stroke-primary/70" : "fill-foreground/10 stroke-foreground/60"}
                      initial={{ scale: 0.25, opacity: 0 }}
                      animate={{ scale: [0.25, 1], opacity: [0.6, 0] }}
                      transition={{ duration: 1.1, delay: wait + DROP_START + late, ease: "easeOut" }}
                    />
                  ))}
                </Pin>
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
              const point = r.upazilaId ? shapes?.UPAZILAS[r.upazilaId] : undefined;
              const p = point ? { x: point[0], y: point[1] } : at(r.districtId);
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
            {/* and a small one on each request that sits away from the centre: it opens the card of that request */}
            {spots.map((s) =>
              s.placed ? (
                <Pin key={`spot-${s.pin.id}`} x={s.x} y={s.y}>
                  <circle cx={s.x} cy={s.y} r={6.5} fill="transparent" data-spot={s.pin.id} {...hit(s.placeId, s.pin.id)} />
                </Pin>
              ) : null
            )}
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
              top: `calc(${noteY * 100}% - ${!notedSpot && noted.id === focus?.id ? 28 : 13}px)`,
              // near a side it hangs from that side, in the middle it sits centred, so it never leaves the map
              ...(noteX > 0.62
                ? { right: `calc(${(1 - noteX) * 100}% - 14px)`, transform: "translateY(-100%)" }
                : noteX < 0.38
                  ? { left: `calc(${noteX * 100}% - 14px)`, transform: "translateY(-100%)" }
                  : { left: `${noteX * 100}%`, transform: "translate(-50%, -100%)" }),
            }}
          >
            {notedSpot ? (
              <>
                {/* the card of one glow: that request, and any others right beside it */}
                <p className="whitespace-nowrap">
                  <span className="font-semibold">{notedSpot.pin.upazila ? `${notedSpot.pin.upazila}, ${noted.name}` : noted.name}</span>
                  <span className="text-muted-foreground"> · </span>
                  <span className="text-primary">{spotPins.length === 1 ? "open request" : `${spotPins.length} open requests`}</span>
                </p>
                <ul data-map-spot className="mt-1.5 space-y-1 border-t pt-1.5 font-normal">
                  {spotPins.slice(0, 3).map((r) => (
                    <li key={r.id} className="flex gap-1.5">
                      <span className="shrink-0 font-semibold">{r.bloodGroup}</span>
                      <span className="min-w-0 truncate text-muted-foreground">{r.hospitalName}</span>
                      {r.when && <span className="shrink-0 whitespace-nowrap">{r.when}</span>}
                    </li>
                  ))}
                  {spotPins.length > 3 && <li className="text-muted-foreground">+{spotPins.length - 3} more</li>}
                </ul>
              </>
            ) : (
              <>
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
              </>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
}
