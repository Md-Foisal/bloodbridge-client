import { Skeleton } from "@/components/ui/skeleton";
import OpenDistrictsMap from "./open-districts-map";

interface Props {
  // the live numbers for the group and district in the filters; null while they load
  strip?: { open: number; critical: number; urgent: number; text: string } | null;
  // ids of the districts with an open request
  openDistricts?: string[];
  loading?: boolean;
  // the urgency filter in use, and the way to switch it from the strip
  urgency?: string;
  onUrgency?: (urgency: "critical" | "urgent") => void;
}

const link = "group flex items-center gap-2 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-card";
const word = "text-muted-foreground underline-offset-4 group-hover:text-foreground group-hover:underline group-aria-pressed:text-foreground group-aria-pressed:underline";

// the top band of the requests page: the title, the live numbers and the small map of where the need is
export default function RequestsHeader({ strip, openDistricts, loading, urgency, onUrgency }: Props) {
  const places = openDistricts?.length ?? 0;
  return (
    <section className="border-b bg-card">
      <div className="wrap grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-6 py-10 md:gap-x-12 md:py-14">
        <div className="col-span-2 md:col-span-1">
          <p className="eyebrow">Pending requests</p>
          <h1 className="heading-section mt-3">Someone near you needs blood</h1>
          <p className="mt-3 max-w-2xl text-[1.0625rem] leading-relaxed text-muted-foreground">
            These patients are still waiting for a donor. Open a request to see the hospital and the details, then confirm if you can give.
          </p>
        </div>

        <div className="col-start-1 row-start-2 min-h-7 self-center md:self-start">
          {strip ? (
            <ul aria-label={`Right now: ${strip.text}`} className="flex flex-wrap items-center gap-x-6 gap-y-1.5 text-[1.0625rem]">
              <li className="flex items-center gap-2">
                <span aria-hidden className="size-2 rounded-full bg-foreground" />
                <span>
                  <span className="font-semibold">{strip.open}</span> <span className="text-muted-foreground">open</span>
                </span>
              </li>
              {strip.critical > 0 && (
                <li>
                  <button type="button" aria-pressed={urgency === "critical"} onClick={() => onUrgency?.("critical")} className={link}>
                    <span aria-hidden className="size-2 rounded-full bg-primary" />
                    <span>
                      <span className="font-semibold">{strip.critical}</span> <span className={word}>critical</span>
                    </span>
                  </button>
                </li>
              )}
              {strip.urgent > 0 && (
                <li>
                  <button type="button" aria-pressed={urgency === "urgent"} onClick={() => onUrgency?.("urgent")} className={link}>
                    <span aria-hidden className="size-2 rounded-full bg-warn" />
                    <span>
                      <span className="font-semibold">{strip.urgent}</span> <span className={word}>urgent</span>
                    </span>
                  </button>
                </li>
              )}
            </ul>
          ) : loading ? (
            <Skeleton className="h-6 w-56 max-w-full" />
          ) : (
            <p className="text-muted-foreground">The live numbers are not loading right now.</p>
          )}
        </div>

        <figure className="col-start-2 row-start-2 flex flex-col items-center gap-2 md:row-span-2 md:row-start-1">
          <OpenDistrictsMap open={openDistricts} className="w-[5.25rem] md:w-[7.25rem]" />
          <figcaption className="flex min-h-4 items-center gap-1.5 text-xs text-muted-foreground">
            {places > 0 && (
              <>
                <span aria-hidden className="size-2 rounded-[2px] bg-primary" />
                Open in {places} {places === 1 ? "district" : "districts"}
              </>
            )}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
