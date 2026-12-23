import { LAND } from "@/components/home/map/bd-geo";
import { findPoint, makeProjection, type Region } from "@/components/home/map/region";
import { cn } from "@/lib/utils";

// the country in the hero map's soft land style, with the request's district as one red dot
export default function MiniLand({ region, hit, className }: { region: Region; hit?: string; className?: string }) {
  const point = findPoint(region, hit);
  const at = point ? makeProjection(region.points).project(point.lat, point.lon) : null;
  return (
    <svg viewBox="-12 -12 544 688" aria-hidden className={cn("mini-land h-auto w-11 shrink-0", className)}>
      <path d={LAND} className="mini-land-shape" />
      {at && <circle cx={at.x} cy={at.y} r={40} className="mini-land-dot" />}
    </svg>
  );
}
