import { cn } from "@/lib/utils";
import { makeProjection, type Region } from "./region";

interface Props {
  region: Region;
  // one marked place with a ring around it (request cards)
  hit?: string;
  // or many marked places without rings (coverage views)
  hits?: string[];
  // dot size in map units, smaller when the map is drawn big
  dot?: number;
  className?: string;
}

// the whole region as small dots, with some of them marked in red
export default function MiniMap({ region, hit, hits = [], dot = 14, className }: Props) {
  const view = makeProjection(region.points);
  const marked = region.points.find((p) => p.id === hit);
  const at = marked ? view.project(marked.lat, marked.lon) : null;
  return (
    <svg viewBox={`0 0 ${view.width} ${view.height}`} aria-hidden className={cn("h-auto w-14 shrink-0", className)}>
      {region.points.map((p) => {
        const { x, y } = view.project(p.lat, p.lon);
        const on = hits.includes(p.id);
        return <circle key={p.id} cx={x} cy={y} r={on ? dot * 1.25 : dot} className={on ? "fill-primary" : "fill-dot"} />;
      })}
      {at && (
        <>
          <circle cx={at.x} cy={at.y} r={dot * 1.85} className="fill-primary" />
          <circle cx={at.x} cy={at.y} r={dot * 3.6} fill="none" strokeWidth={dot * 0.57} className="stroke-primary" />
        </>
      )}
    </svg>
  );
}
