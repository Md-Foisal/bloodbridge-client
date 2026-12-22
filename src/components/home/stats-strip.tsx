"use client";

import { Skeleton } from "@/components/ui/skeleton";
import CountUp from "./count-up";
import { usePublicStats } from "./live-data";

const number = new Intl.NumberFormat("en");

// four live numbers under the hero, counted up once when they scroll into view.
// if the api is down they show a dash, nothing breaks
export default function StatsStrip({ regionSize, unit }: { regionSize: number; unit: string }) {
  const stats = usePublicStats();
  const s = stats.data;

  const items = [
    { label: "Donors registered", value: s?.donors },
    { label: "Requests posted", value: s?.requests },
    { label: "Donations completed", value: s?.done },
    { label: `Of ${regionSize} ${unit} covered`, value: s?.districtsCovered },
  ];

  return (
    <section aria-label="Numbers so far" className="border-t bg-card">
      <dl className="wrap grid grid-cols-2 lg:grid-cols-4">
        {items.map((item, i) => (
          <div
            key={item.label}
            className={`flex flex-col-reverse gap-1 py-7 ${i % 2 ? "border-l pl-5" : ""} ${i > 1 ? "border-t lg:border-t-0" : ""} ${i === 2 ? "lg:border-l lg:pl-5" : ""}`}
          >
            <dt className="text-sm text-muted-foreground">{item.label}</dt>
            <dd className="text-4xl leading-none font-semibold tracking-tight">
              {stats.isPending ? (
                <Skeleton className="h-9 w-20" />
              ) : typeof item.value === "number" ? (
                <CountUp value={item.value} format={number.format} delay={i * 0.08} />
              ) : (
                <>
                  <span aria-hidden className="text-muted-foreground">
                    –
                  </span>
                  <span className="sr-only">not available right now</span>
                </>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
