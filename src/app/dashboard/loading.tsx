import { ListSkeleton } from "@/components/dashboard/skeletons";
import { Skeleton } from "@/components/ui/skeleton";

// shown while a dashboard page checks the role on the server. the pages that wait are the lists,
// so this has their shape: the page header, the filter bar, then cards on phones and a table from md up
export default function DashboardLoading() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <div className="mb-6 space-y-3 border-b pb-6">
        <Skeleton className="h-8 w-72 max-w-full" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <div className="overflow-hidden rounded-xl border bg-card">
        <div className="flex flex-col gap-2.5 border-b p-3 sm:flex-row sm:px-4">
          <Skeleton className="h-10 w-full rounded-lg sm:w-44" />
          <Skeleton className="h-10 w-full rounded-lg sm:w-44" />
        </div>
        <ListSkeleton rows={6} cols={7} />
      </div>
    </div>
  );
}
