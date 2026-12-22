"use client";

import { ChevronDown, ChevronRight, CornerDownLeft, Droplet, HandHeart, MapPinned, UsersRound, type LucideIcon } from "lucide-react";
import { PopoverDescription, PopoverTitle } from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import CountUp from "../count-up";
import BandPopover from "./band-popover";
import CoverageMap from "./coverage-map";
import Sparkline from "./sparkline";
import type { BandData } from "./use-band-data";

const number = new Intl.NumberFormat("en");

// the request statuses keep the colours they have everywhere else on the site
const STATUS_TONE: Record<string, string> = {
  pending: "bg-warn",
  inprogress: "bg-info",
  done: "bg-success",
  canceled: "bg-muted-foreground",
};

interface StepProps {
  index: number;
  icon: LucideIcon;
  name: string;
  // the small words under the number
  unit: string;
  value?: number;
  // printed after the number in a quieter weight, the "/64" of the reach
  outOf?: number;
  loading: boolean;
  // the line under the number: a sparkline with its growth, or the coverage bar
  trend?: React.ReactNode;
  note?: React.ReactNode;
  // drawn at the right of the number (the small map)
  aside?: React.ReactNode;
  popover?: React.ReactNode;
  // false when only the four totals are known: the lines under them take no room then
  roomy: boolean;
}

// one step of the flow: its icon on the rail, the number, the six months and one sentence.
// all four are built here, so they are the same size and line up
function Step({ index, icon: Icon, name, unit, value, outOf, loading, trend, note, aside, popover, roomy }: StepProps) {
  const last = index === 3;
  const face = (
    <>
      <span className="flex min-w-0 flex-col">
        <span className="eyebrow flex items-center gap-1">
          {name}
          {popover && (
            <ChevronDown
              aria-hidden
              className="size-3.5 transition-transform duration-150 group-data-[state=open]/band:rotate-180 motion-reduce:transition-none"
            />
          )}
        </span>
        <span className="mt-2 flex items-baseline gap-1 text-4xl leading-none font-semibold tracking-tight text-foreground">
          {loading ? (
            <Skeleton className="h-9 w-20" />
          ) : typeof value === "number" ? (
            <>
              <CountUp value={value} format={number.format} delay={index * 0.08} />
              {outOf !== undefined && (
                <span className="text-xl leading-none font-medium tracking-normal text-muted-foreground">
                  <span aria-hidden>/</span>
                  <span className="sr-only"> of </span>
                  {number.format(outOf)}
                </span>
              )}
            </>
          ) : (
            <>
              <span aria-hidden className="text-muted-foreground">
                –
              </span>
              <span className="sr-only">not available right now</span>
            </>
          )}
        </span>
        <span className="mt-1.5 text-sm text-muted-foreground">{unit}</span>
      </span>
      {aside}
      {popover && <span className="sr-only">. Show the breakdown</span>}
    </>
  );

  return (
    <li className="flex min-w-0 flex-col">
      {/* the rail: this step's icon, then a hairline that runs to the next one */}
      <div aria-hidden className="flex h-9 items-center">
        <span className="grid size-9 shrink-0 place-items-center rounded-full border border-foreground/30 bg-card text-foreground">
          <Icon className="size-4" strokeWidth={1.75} />
        </span>
        {!last && (
          <>
            <span className="ml-3 h-px flex-1 bg-border" />
            {/* on phones the second step ends the row, so its arrow turns down to the next row */}
            {index === 1 ? (
              <>
                <CornerDownLeft className="mr-1 ml-1.5 size-4 text-muted-foreground lg:hidden" strokeWidth={1.5} />
                <ChevronRight className="mr-2 -ml-1.5 hidden size-4 text-muted-foreground lg:block" strokeWidth={1.5} />
              </>
            ) : (
              <ChevronRight className="mr-2 -ml-1.5 size-4 text-muted-foreground" strokeWidth={1.5} />
            )}
          </>
        )}
      </div>

      <div className="mt-4 flex flex-1 flex-col pr-4 sm:pr-6">
        {popover ? (
          <BandPopover trigger={face}>{popover}</BandPopover>
        ) : (
          <div className="flex items-end justify-between gap-3 py-1.5 sm:justify-start sm:gap-6">{face}</div>
        )}
        {/* with the full numbers both lines keep their height when empty, so the four steps stay level */}
        {(roomy || trend) && (
          <div className="mt-3 flex min-h-7 flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">{trend}</div>
        )}
        {(roomy || note) && <p className="mt-2 min-h-6 text-sm text-foreground">{note}</p>}
      </div>
    </li>
  );
}

function Trend({ points, growth, label, delay }: { points: number[]; growth: string | null; label: string; delay: number }) {
  return (
    <>
      <Sparkline points={points} label={label} delay={delay} />
      {growth && <span className="whitespace-nowrap">{growth}</span>}
    </>
  );
}

// the band under the hero. it reads as one flow: donors, the requests they answer, the donations that
// came of them, and how far across the country it reaches. plain props in, so any data can be shown
export default function StatsBand({ data, regionSize, unit }: { data: BandData; regionSize: number; unit: string }) {
  const { view, basics, loading } = data;
  const missing = view?.reach.missing ?? [];
  const covered = view ? regionSize - missing.length : basics?.covered;
  const open = view?.requests.breakdown.find((b) => b.key === "pending")?.count ?? 0;
  const roomy = Boolean(view) || loading;
  const groups = view?.donors.byGroup.filter((g) => g.count > 0).length ?? 0;
  const statusTotal = view?.requests.breakdown.reduce((sum, b) => sum + b.count, 0) ?? 0;

  return (
    <section aria-label="Numbers so far" className="border-t bg-card">
      <div className="wrap py-8 md:py-10">
        <div className="flex items-baseline justify-between gap-4">
          <p className="eyebrow">From donor to {unit.replace(/s$/, "")}</p>
          <p className="min-h-5 text-right text-[0.8125rem] text-muted-foreground">{view?.updated}</p>
        </div>

        <ol className="mt-6 grid grid-cols-2 gap-y-9 lg:grid-cols-4">
          <Step
            index={0}
            icon={UsersRound}
            name="Donors"
            unit="registered"
            value={view?.donors.value ?? basics?.donors}
            loading={loading}
            roomy={roomy}
            trend={view && <Trend points={view.donors.spark} growth={view.donors.growth} label="New donors, last six months" delay={0} />}
            note={view && groups > 0 && (groups === 8 ? "Across all 8 blood groups" : `Across ${groups} of 8 blood groups`)}
            popover={
              view && (
                <>
                  <PopoverTitle className="heading-card text-base">Donors by blood group</PopoverTitle>
                  <ul className="grid grid-cols-8 gap-1.5">
                    {view.donors.byGroup.map((g) => (
                      <li key={g.bloodGroup} className="flex flex-col items-center gap-1">
                        <span aria-hidden className="text-xs text-muted-foreground tabular-nums">
                          {number.format(g.count)}
                        </span>
                        <span aria-hidden className="flex h-14 w-full items-end rounded-sm bg-muted">
                          <span
                            className="w-full rounded-sm bg-foreground/80"
                            style={{ height: g.count ? `${Math.max(6, g.share * 100)}%` : 0 }}
                          />
                        </span>
                        <span aria-hidden className="text-xs font-semibold">
                          {g.bloodGroup.replace("-", "−")}
                        </span>
                        <span className="sr-only">{g.text}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )
            }
          />

          <Step
            index={1}
            icon={HandHeart}
            name="Requests"
            unit="posted"
            value={view?.requests.value ?? basics?.requests}
            loading={loading}
            roomy={roomy}
            trend={
              view && <Trend points={view.requests.spark} growth={view.requests.growth} label="Requests posted, last six months" delay={0.08} />
            }
            note={
              view && (
                <span className="inline-flex items-center gap-2">
                  {/* the one red of the band: blood is needed right now */}
                  <span aria-hidden className={cn("size-2 rounded-full", open > 0 ? "bg-primary" : "bg-muted-foreground/50")} />
                  {view.requests.note}
                </span>
              )
            }
            popover={
              view && (
                <>
                  <PopoverTitle className="heading-card text-base">Requests by status</PopoverTitle>
                  {statusTotal > 0 && (
                    <div aria-hidden className="flex h-1.5 gap-0.5 overflow-hidden rounded-full">
                      {view.requests.breakdown.map(
                        (b) => b.count > 0 && <span key={b.key} className={STATUS_TONE[b.key]} style={{ flexGrow: b.count }} />,
                      )}
                    </div>
                  )}
                  <ul className="flex flex-col gap-1.5">
                    {view.requests.breakdown.map((b) => (
                      <li key={b.key} className="flex items-center gap-2">
                        <span aria-hidden className={cn("size-2 rounded-full", STATUS_TONE[b.key])} />
                        <span aria-hidden className="flex-1">
                          {b.label}
                        </span>
                        <span aria-hidden className="font-semibold tabular-nums">
                          {number.format(b.count)}
                        </span>
                        <span className="sr-only">{b.text}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )
            }
          />

          <Step
            index={2}
            icon={Droplet}
            name="Donations"
            unit="completed"
            value={view?.donations.value ?? basics?.donations}
            loading={loading}
            roomy={roomy}
            trend={
              view && (
                <Trend points={view.donations.spark} growth={view.donations.growth} label="Donations completed, last six months" delay={0.16} />
              )
            }
            note={view?.donations.note}
            popover={
              view && (
                <>
                  <PopoverTitle className="heading-card text-base">Donations</PopoverTitle>
                  <p className="font-semibold tabular-nums">{view.donations.breakdown}</p>
                  <PopoverDescription>One donation can help up to three people. That is how the people helped are counted.</PopoverDescription>
                </>
              )
            }
          />

          <Step
            index={3}
            icon={MapPinned}
            name="Reach"
            unit={`${unit} covered`}
            value={covered}
            outOf={regionSize}
            loading={loading}
            roomy={roomy}
            aside={<CoverageMap covered={view?.reach.covered} />}
            trend={
              typeof covered === "number" && (
                <span
                  role="img"
                  aria-label={`${Math.floor((covered / regionSize) * 100)}% of ${unit} covered`}
                  className="flex h-1.5 w-24 overflow-hidden rounded-full bg-muted"
                >
                  <span className="rounded-full bg-success" style={{ width: `${(covered / regionSize) * 100}%` }} />
                </span>
              )
            }
            note={view && (missing.length ? `${number.format(missing.length)} still to reach` : "Every one is covered")}
            popover={
              view && (
                <>
                  <PopoverTitle className="heading-card text-base">{view.reach.label}</PopoverTitle>
                  <div className="flex items-start gap-4">
                    <CoverageMap covered={view.reach.covered} className="h-28 w-[88px]" />
                    <div className="flex min-w-0 flex-col gap-2">
                      <p>
                        {missing.length > 2
                          ? `${number.format(missing.length)} ${unit} have no donor yet.`
                          : (view.reach.missingLabel ?? "A donor is registered in every one.")}
                      </p>
                      <p className="flex flex-col gap-1 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1.5">
                          <span aria-hidden className="size-2.5 rounded-[3px] bg-(--map-cover)" />
                          Has a donor
                        </span>
                        <span className="flex items-center gap-1.5">
                          <span aria-hidden className="size-2.5 rounded-[3px] border-[1.5px] border-foreground" />
                          No donor yet
                        </span>
                      </p>
                    </div>
                  </div>
                  {missing.length > 2 && (
                    <p className="max-h-28 overflow-y-auto text-xs leading-relaxed text-muted-foreground">
                      Missing: {missing.map((m) => m.name).join(", ")}
                    </p>
                  )}
                </>
              )
            }
          />
        </ol>
      </div>
    </section>
  );
}
