"use client";

import { useEffect, useState } from "react";
import { LAND } from "@/components/home/map/bd-geo";
import { loadShapes, type Shapes } from "@/components/home/map/shapes";
import { cn } from "@/lib/utils";

// the box the land and all district shapes fit in, in the units of bd-geo.ts
const BOX = "0 0 520 664";

// the district shapes are the hero map's own lazy file, asked for once the page is idle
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

// the small country at the top of the requests page: a district with an open request is the need red,
// the rest is quiet land. until the shapes (or the list) arrive it is the plain land, the same size
export default function OpenDistrictsMap({ open, className }: { open?: string[]; className?: string }) {
  const shapes = useShapes();
  const ready = shapes && open;
  const marked = new Set(open);
  const ids = ready ? Object.keys(shapes.DISTRICTS) : [];

  return (
    <svg viewBox={BOX} aria-hidden className={cn("h-auto shrink-0", className)}>
      {!ready && <path d={LAND} className="open-map-land" vectorEffect="non-scaling-stroke" />}
      {ready && (
        <g className="coverage-in">
          {ids
            .filter((id) => !marked.has(id))
            .map((id) => (
              <path key={id} d={shapes.DISTRICTS[id]} className="open-map-land" vectorEffect="non-scaling-stroke" />
            ))}
          {/* the red ones are drawn last so a neighbour's outline never cuts into them */}
          {ids
            .filter((id) => marked.has(id))
            .map((id) => (
              <path key={id} d={shapes.DISTRICTS[id]} className="open-map-need" vectorEffect="non-scaling-stroke" />
            ))}
        </g>
      )}
    </svg>
  );
}
