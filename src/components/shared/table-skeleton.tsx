import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

// the shape of a table while it loads: a head row, then rows of two lines
export default function TableSkeleton({ rows = 5, cols = 6, className }: { rows?: number; cols?: number; className?: string }) {
  const grid = { gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` };
  return (
    <div className={cn("overflow-hidden rounded-xl border bg-card", className)} aria-busy="true" aria-label="Loading">
      <div className="grid h-10 items-center gap-4 border-b bg-muted/40 px-5" style={grid}>
        {Array.from({ length: cols }).map((_, c) => (
          <Skeleton key={c} className="h-2.5 w-14 max-w-full" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="grid items-center gap-4 border-b px-5 py-4 last:border-b-0" style={grid}>
          {Array.from({ length: cols }).map((_, c) => (
            <div key={c} className="space-y-2">
              <Skeleton className="h-3.5 w-4/5" />
              {c < 3 && <Skeleton className="h-3 w-1/2" />}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
