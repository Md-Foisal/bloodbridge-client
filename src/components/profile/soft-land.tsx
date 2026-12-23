"use client";

import { useEffect, useState } from "react";
import { LAND } from "@/components/home/map/bd-geo";
import { region } from "@/components/home/map/current";
import { findPoint, makeProjection } from "@/components/home/map/region";
import { useRequestPins } from "@/hooks/use-map-data";
import { cn } from "@/lib/utils";

// the profile's maps in the hero's soft land look: pale land, thin district edges, and the member's own district
// raised a little off the land with its centre marked. one red only: the mark is red when that district has an open
// request right now, ink otherwise. the cover, the "Your area" card and the donor card (and its png) all draw this

// the land in map units (the hero's projection), with a little room round it
export const LAND_BOX = { x: -12, y: -12, w: 544, h: 688 };
// how far the own district lifts, and where its shadow falls, in map units
const LIFT = { x: -1.5, y: -3.5 };
const DROP = { x: 2.5, y: 5 };

type Paths = Record<string, string>;
let cache: Paths | null = null;
// the district edges come with the hero's shapes file, loaded after first paint and kept
export const loadDistrictPaths = () =>
  cache ? Promise.resolve(cache) : import("@/components/home/map/bd-districts").then((m) => (cache = m.DISTRICTS));

function useDistrictPaths() {
  const [paths, setPaths] = useState<Paths | null>(cache);
  useEffect(() => {
    if (paths) return;
    let on = true;
    void loadDistrictPaths().then((p) => on && setPaths(p));
    return () => {
      on = false;
    };
  }, [paths]);
  return paths;
}

// true when an open request sits in this district (the same public list the hero map uses)
export function useDistrictOpen(districtId: string | null) {
  const pins = useRequestPins();
  return Boolean(districtId && pins.data?.some((p) => p.districtId === districtId));
}

export function homePoint(districtId: string | null) {
  const p = findPoint(region, districtId);
  return p ? makeProjection(region.points).project(p.lat, p.lon) : null;
}

// fixed colours for the card, which is always light (it prints and forwards the same everywhere)
export const CARD_LAND = { land: "#eef2ec", edge: "#cfd8d0", rim: "#b9c5bc", raised: "#ffffff", shadow: "rgba(19, 34, 30, 0.16)" };

export function SoftLand({
  districtId,
  open,
  tone = "theme",
  className,
  style,
  viewBox,
  preserveAspectRatio,
  dot = 5.5,
}: {
  districtId: string | null;
  open: boolean;
  // theme: follows light / dark; card: the card's fixed light colours
  tone?: "theme" | "card";
  className?: string;
  style?: React.CSSProperties;
  viewBox?: string;
  preserveAspectRatio?: string;
  // the mark's size in map units: bigger when the map is drawn small, so it still shows
  dot?: number;
}) {
  const paths = useDistrictPaths();
  const home = homePoint(districtId);
  const own = districtId && paths ? paths[districtId] : null;
  const card = tone === "card";
  const mark = open ? (card ? "#b4121f" : "var(--primary)") : card ? "#13221e" : "var(--foreground)";
  return (
    <svg
      viewBox={viewBox ?? `${LAND_BOX.x} ${LAND_BOX.y} ${LAND_BOX.w} ${LAND_BOX.h}`}
      aria-hidden
      preserveAspectRatio={preserveAspectRatio}
      data-soft-land={districtId ?? ""}
      data-open={open ? "true" : "false"}
      className={cn("soft-land", card && "soft-land-card", className)}
      style={style}
    >
      <path d={LAND} className="soft-land-shape" />
      {paths && (
        <g className="soft-land-edges">
          {Object.entries(paths).map(([id, d]) => (id === districtId ? null : <path key={id} d={d} />))}
        </g>
      )}
      {own && (
        <>
          <path d={own} transform={`translate(${DROP.x} ${DROP.y})`} className="soft-land-drop" />
          <path d={own} transform={`translate(${LIFT.x} ${LIFT.y})`} className="soft-land-own" style={{ stroke: mark }} />
        </>
      )}
      {home && (
        <g transform={own ? `translate(${LIFT.x} ${LIFT.y})` : undefined}>
          <circle cx={home.x} cy={home.y} r={dot * 1.65} className="soft-land-ring" />
          <circle cx={home.x} cy={home.y} r={dot} style={{ fill: mark }} />
        </g>
      )}
    </svg>
  );
}

// the same drawing on a canvas, for the card png. box is where the land goes on the card, in card units
export async function drawSoftLand(
  ctx: CanvasRenderingContext2D,
  box: { x: number; y: number; w: number; h: number },
  districtId: string | null,
  open: boolean,
  dot = 12,
) {
  const paths = await loadDistrictPaths().catch(() => null);
  const s = Math.min(box.w / LAND_BOX.w, box.h / LAND_BOX.h);
  const ox = box.x + box.w - LAND_BOX.w * s - LAND_BOX.x * s;
  const oy = box.y + (box.h - LAND_BOX.h * s) / 2 - LAND_BOX.y * s;
  const mark = open ? "#b4121f" : "#13221e";
  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(s, s);
  const hair = 1 / s;
  ctx.lineJoin = "round";
  // the land with a soft shadow under it
  ctx.save();
  ctx.shadowColor = "rgba(19, 34, 30, 0.14)";
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 2;
  ctx.fillStyle = CARD_LAND.land;
  ctx.fill(new Path2D(LAND));
  ctx.restore();
  ctx.strokeStyle = CARD_LAND.edge;
  ctx.lineWidth = 0.8 * hair;
  if (paths) for (const [id, d] of Object.entries(paths)) if (id !== districtId) ctx.stroke(new Path2D(d));
  ctx.strokeStyle = CARD_LAND.rim;
  ctx.lineWidth = hair;
  ctx.stroke(new Path2D(LAND));
  const own = districtId && paths ? paths[districtId] : null;
  if (own) {
    const p = new Path2D(own);
    ctx.save();
    ctx.translate(DROP.x, DROP.y);
    ctx.fillStyle = CARD_LAND.shadow;
    ctx.fill(p);
    ctx.restore();
    ctx.save();
    ctx.translate(LIFT.x, LIFT.y);
    ctx.fillStyle = CARD_LAND.raised;
    ctx.fill(p);
    ctx.strokeStyle = mark;
    ctx.lineWidth = 1.6 * hair;
    ctx.stroke(p);
    ctx.restore();
  }
  const home = homePoint(districtId);
  if (home) {
    const lx = own ? LIFT.x : 0;
    const ly = own ? LIFT.y : 0;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(home.x + lx, home.y + ly, dot * 1.65, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = mark;
    ctx.beginPath();
    ctx.arc(home.x + lx, home.y + ly, dot, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
