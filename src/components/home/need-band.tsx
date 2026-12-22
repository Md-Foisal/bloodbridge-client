import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export type NeedLevel = "critical" | "high" | "normal";

export interface NeedGroup {
  bloodGroup: string;
  openCount: number;
  criticalCount: number;
  level: NeedLevel;
  href: string;
}

interface Props {
  groups?: NeedGroup[];
  loading?: boolean;
  failed?: boolean;
}

const LEVEL: Record<NeedLevel, { label: string; bars: number }> = {
  critical: { label: "Critical", bars: 3 },
  high: { label: "High", bars: 2 },
  normal: { label: "Normal", bars: 1 },
};

const tile = "flex h-full min-h-[8.25rem] flex-col rounded-xl border bg-card p-4";
const SLOTS = [0, 1, 2, 3, 4, 5, 6, 7];

// eight tiles, one per blood group. the level is the word plus one to three bars,
// so it does not lean on colour. red is kept for critical only
export default function NeedBand({ groups, loading, failed }: Props) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" role="status" aria-busy="true" aria-label="Loading blood need">
        {SLOTS.map((i) => (
          <div key={i} className={tile}>
            <Skeleton className="h-8 w-12" />
            <Skeleton className="mt-auto h-3 w-16" />
            <Skeleton className="mt-2 h-3 w-20" />
          </div>
        ))}
      </div>
    );
  }

  if (failed || !groups?.length) {
    return (
      <div className="flex min-h-[17.25rem] flex-col justify-center rounded-xl border border-dashed bg-card px-6 py-10 text-center">
        <p className="heading-card">The need by group is not loading right now</p>
        <p className="mx-auto mt-2 max-w-md text-muted-foreground">
          Please try again in a little while. The full list of{" "}
          <Link href="/donation-requests" className="font-medium text-foreground underline underline-offset-4">
            open requests
          </Link>{" "}
          is still there.
        </p>
      </div>
    );
  }

  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {groups.map((g) => {
        const level = LEVEL[g.level] ?? LEVEL.normal;
        const critical = g.level === "critical";
        return (
          <li key={g.bloodGroup}>
            <Link
              href={g.href}
              className={cn(tile, "transition-colors duration-150 hover:border-foreground", critical && "border-primary")}
            >
              <span className="flex items-start justify-between gap-2">
                <span className="text-[1.75rem] leading-none font-bold tracking-tight">
                  <span className="sr-only">Blood group </span>
                  {g.bloodGroup.replace("-", "−")}
                </span>
                <span aria-hidden className="mt-1 flex items-end gap-[3px]">
                  {[1, 2, 3].map((n) => (
                    <span
                      key={n}
                      className={cn(
                        "w-1.5 rounded-[2px]",
                        n === 1 ? "h-2" : n === 2 ? "h-3" : "h-4",
                        n > level.bars ? "bg-border" : critical ? "bg-primary" : "bg-foreground",
                      )}
                    />
                  ))}
                </span>
              </span>
              <span className={cn("mt-auto pt-5 text-[0.9375rem] font-semibold", critical && "text-primary")}>
                {level.label}
                <span className="sr-only"> need</span>
              </span>
              <span className="text-sm text-muted-foreground">
                <span className="sr-only">, </span>
                {g.openCount ? `${g.openCount} open ${g.openCount === 1 ? "request" : "requests"}` : "No open requests"}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
