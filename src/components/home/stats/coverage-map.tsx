"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { LAND } from "../map/bd-geo";
import { loadShapes, type Shapes } from "../map/shapes";

// the box the land and all district shapes fit in, in the units of bd-geo.ts
const BOX = "0 0 520 664";

// the district shapes are the hero map's own lazy file, so the browser fetches it once for both
function useShapes() {
  const [shapes, setShapes] = useState<Shapes>();
  useEffect(() => {
    let on = true;
    const start = () =>
      void loadShapes()
        .then((s) => on && setShapes(s))
        .catch(() => undefined);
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
  return shapes;
}

// the tiny country beside the district count: a district with a donor is filled green, one without is a hollow
// ink outline. until the shapes arrive (or when the covered list is not known) it is the plain land, same size
export default function CoverageMap({ covered, className }: { covered?: string[]; className?: string }) {
  const shapes = useShapes();
  const ready = shapes && covered;
  const have = new Set(covered);
  const ids = ready ? Object.keys(shapes.DISTRICTS) : [];

  return (
    <svg viewBox={BOX} aria-hidden className={cn("h-16 w-[50px] shrink-0", className)}>
      {!ready && <path d={LAND} className="fill-muted stroke-border" strokeWidth={1} vectorEffect="non-scaling-stroke" />}
      {ready && (
        <g className="coverage-in">
          {ids
            .filter((id) => have.has(id))
            .map((id) => (
              <path key={id} d={shapes.DISTRICTS[id]} className="coverage-on" vectorEffect="non-scaling-stroke" />
            ))}
          {/* the hollow ones are drawn last so their outline is never covered by a neighbour */}
          {ids
            .filter((id) => !have.has(id))
            .map((id) => (
              <path key={id} d={shapes.DISTRICTS[id]} className="coverage-off" vectorEffect="non-scaling-stroke" />
            ))}
        </g>
      )}
    </svg>
  );
}
