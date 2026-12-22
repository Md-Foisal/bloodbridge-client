import { Skeleton } from "@/components/ui/skeleton";

// same shape as an inner page: the title band, then a row of cards
export default function SiteLoading() {
  return (
    <div aria-busy="true" aria-label="Loading page">
      <div className="border-b bg-card">
        <div className="wrap space-y-4 py-12 md:py-14">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-9 w-80 max-w-full" />
          <Skeleton className="h-5 w-[32rem] max-w-full" />
        </div>
      </div>
      <div className="wrap grid gap-5 py-10 md:grid-cols-2 md:py-14 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-[19rem] rounded-xl" />
        ))}
      </div>
    </div>
  );
}
