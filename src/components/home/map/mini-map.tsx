"use client";

import { useEffect, useState } from "react";
import { LAND_BOX, loadDistrictPaths } from "@/components/profile/soft-land";
import { cn } from "@/lib/utils";
import { LAND } from "./bd-geo";
import { makeProjection, type Region } from "./region";

interface Props {
  region: Region;
  // one marked place, raised with a red mark (a place with an open request)
  hit?: string;
  // or many marked places, filled red (coverage views: someone is waiting there)
  hits?: string[];
  // the mark's size in map units, bigger when the map is drawn small
  dot?: number;
  className?: string;
}

// the country in the hero map's soft land look: pale land, thin district edges, and the marked places in red.
// the edges arrive after first paint; until then the marked places show as red dots at their centres
export default function MiniMap({ region, hit, hits = [], dot = 14, className }: Props) {
  const [paths, setPaths] = useState<Record<string, string> | null>(null);
  useEffect(() => {
    let on = true;
    void loadDistrictPaths()
      .then((p) => on && setPaths(p))
      .catch(() => undefined);
    return () => {
      on = false;
    };
  }, []);
  const view = makeProjection(region.points);
  const marked = [...hits, ...(hit ? [hit] : [])];
  const centre = (id: string) => {
    const p = region.points.find((q) => q.id === id);
    return p ? view.project(p.lat, p.lon) : null;
  };
  return (
    <svg
      viewBox={`${LAND_BOX.x} ${LAND_BOX.y} ${LAND_BOX.w} ${LAND_BOX.h}`}
      aria-hidden
      data-mini-map={marked.length}
      className={cn("soft-land h-auto w-14 shrink-0", className)}
    >
      <path d={LAND} className="soft-land-shape" />
      {paths && (
        <g className="soft-land-edges">
          {Object.entries(paths).map(([id, d]) => (
            <path key={id} d={d} className={marked.includes(id) ? "mini-map-hit" : undefined} />
          ))}
        </g>
      )}
      {marked.map((id) => {
        const at = centre(id);
        if (!at) return null;
        return paths ? (
          id === hit ? <circle key={id} cx={at.x} cy={at.y} r={dot} className="fill-primary" /> : null
        ) : (
          <circle key={id} cx={at.x} cy={at.y} r={dot * 1.2} className="fill-primary" />
        );
      })}
    </svg>
  );
}
