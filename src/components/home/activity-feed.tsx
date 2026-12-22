import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export interface FeedEvent {
  id: string;
  type: string;
  // "A+ donor helped in Sylhet": a place and a group, never a name
  text: string;
  // "2h ago". empty until the browser knows the time
  ago: string;
  at: string;
}

interface Props {
  events?: FeedEvent[];
  loading?: boolean;
  failed?: boolean;
}

const row = "flex items-baseline gap-3 py-3";

// the last few things that happened. a red dot is a new request, an ink ring is a donor stepping in
export default function ActivityFeed({ events, loading, failed }: Props) {
  return (
    <div className="flex h-full flex-col rounded-xl border bg-card p-5 sm:p-6">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="heading-card">Just now</h3>
        <p className="text-sm text-muted-foreground">Shown without names</p>
      </div>

      {loading ? (
        <div className="mt-3" role="status" aria-busy="true" aria-label="Loading recent activity">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className={cn(row, "items-center", i && "border-t")}>
              <Skeleton className="size-2 rounded-full" />
              <Skeleton className="h-4 flex-1" />
              <Skeleton className="h-3 w-10" />
            </div>
          ))}
        </div>
      ) : events?.length ? (
        <ol className="mt-3">
          {events.map((e, i) => {
            const request = e.type.startsWith("request");
            return (
              <li key={e.id} className={cn(row, i && "border-t")}>
                <span
                  aria-hidden
                  className={cn(
                    "size-2 shrink-0 -translate-y-px rounded-full",
                    request ? "bg-primary" : "border-[1.5px] border-foreground",
                  )}
                />
                <span className="min-w-0 flex-1 leading-snug">{e.text.replace(/-(?= )/, "−")}</span>
                {e.ago && (
                  <time dateTime={e.at} className="shrink-0 text-sm text-muted-foreground">
                    {e.ago}
                  </time>
                )}
              </li>
            );
          })}
        </ol>
      ) : (
        <div className="my-auto py-8 text-center">
          <p className="font-semibold">{failed ? "Recent activity is not loading right now" : "Quiet for the moment"}</p>
          <p className="mx-auto mt-1 max-w-xs text-sm text-muted-foreground">
            {failed ? "Please try again in a little while." : "New requests and donations show up here as they happen."}
          </p>
        </div>
      )}
    </div>
  );
}
