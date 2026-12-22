"use client";

import { motion, useReducedMotion } from "motion/react";
import { findPoint, makeProjection, nearestTo, type Region } from "./region";

interface Props {
  region: Region;
  focusId: string;
  // ids of the places that have an open request right now
  openIds?: string[];
  onPick?: (id: string) => void;
}

const RINGS = [50, 100];

function degreeLabel(value: number, positive: string, negative: string) {
  return `${Math.abs(value)}°${value >= 0 ? positive : negative}`;
}

// the region drawn only from its places: one dot each, no borders.
// the picked place gets distance rings and lines to its three nearest places
export default function DotMap({ region, focusId, openIds = [], onPick }: Props) {
  const reduce = useReducedMotion();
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

  return (
    <svg viewBox={`0 0 ${view.width} ${view.height}`} role="img" aria-label={label} className="block h-auto w-full overflow-visible">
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

        {/* rings and lines are redrawn with a quick fade when another place is picked */}
        <motion.g
          key={focus.id}
          className="reveal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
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
          {near.map((n) => {
            const to = view.project(n.point.lat, n.point.lon);
            return (
              <line
                key={n.point.id}
                x1={here.x}
                y1={here.y}
                x2={to.x}
                y2={to.y}
                strokeWidth={1.2}
                className="stroke-foreground"
              />
            );
          })}
        </motion.g>

        {region.points.map((p, i) => {
          const { x, y } = view.project(p.lat, p.lon);
          const isFocus = p.id === focus.id;
          const open = openIds.includes(p.id);
          const offset = region.labels[p.id];
          return (
            <g key={p.id} onClick={onPick ? () => onPick(p.id) : undefined} className={onPick ? "cursor-pointer" : undefined}>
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

        <motion.circle
          cx={here.x}
          cy={here.y}
          r={11}
          fill="none"
          strokeWidth={1.5}
          className="pointer-events-none stroke-primary"
          animate={reduce ? undefined : { scale: [1, 1.4, 1], opacity: [1, 0.35, 1] }}
          transition={{ duration: 3.6, ease: "easeInOut", repeat: Infinity }}
        />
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
  );
}
