import { cn } from "@/lib/utils";
import { makeProjection, type Region } from "./region";

// the whole region as tiny dots with one place marked, used on request cards
export default function MiniMap({ region, hit, className }: { region: Region; hit?: string; className?: string }) {
  const view = makeProjection(region.points);
  const marked = region.points.find((p) => p.id === hit);
  const at = marked ? view.project(marked.lat, marked.lon) : null;
  return (
    <svg viewBox={`0 0 ${view.width} ${view.height}`} aria-hidden className={cn("h-auto w-14 shrink-0", className)}>
      {region.points.map((p) => {
        const { x, y } = view.project(p.lat, p.lon);
        return <circle key={p.id} cx={x} cy={y} r={14} className="fill-dot" />;
      })}
      {at && (
        <>
          <circle cx={at.x} cy={at.y} r={26} className="fill-primary" />
          <circle cx={at.x} cy={at.y} r={50} fill="none" strokeWidth={8} className="stroke-primary" />
        </>
      )}
    </svg>
  );
}
