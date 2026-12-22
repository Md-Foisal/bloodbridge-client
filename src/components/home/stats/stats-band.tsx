"use client";

import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUp, ChevronDown, ChevronRight, Droplet, HandHeart, MapPinned, UsersRound, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { PopoverDescription, PopoverTitle } from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCount, STEP_TARGETS } from "@/lib/band";
import { cn } from "@/lib/utils";
import BandPopover from "./band-popover";
import CoverageMap from "./coverage-map";
import LiveNumber from "./live-number";
import RangeSwitch from "./range-switch";
import ShareImpact from "./share-impact";
import Sparkline, { type SparkPoint } from "./sparkline";
import type { BandData, BandStepKey, BandView } from "./use-band-data";

// the request statuses keep the colours they have everywhere else on the site
const STATUS_TONE: Record<string, string> = {
  pending: "bg-warn",
  inprogress: "bg-info",
  done: "bg-success",
  canceled: "bg-muted-foreground",
};

// one dot travels the whole flow: each connector takes its turn inside one shared cycle (globals.css).
// on phones the second connector ends in a turn down to the next row, which takes 0.8s of its own
const TRAVEL_DELAY = [0, 3.5, 7.8];
const TURN_DELAY = 7;
// the turn at the end of the first row on phones: the hairline runs on and bends down to the next row
const TURN = "M0 14H4a6 6 0 0 1 6 6V28";
// how long "Milestone reached" stays before the bar goes back to the next one
const CHEER_MS = 7200;

// where a step's link points: along to a page, down to a section, or back up to the map
const STEP_ARROW: Record<BandStepKey, LucideIcon> = { donors: ArrowRight, requests: ArrowRight, donations: ArrowDown, reach: ArrowUp };

type Change = BandView["donors"]["change"];

interface StepProps {
  index: number;
  step: BandStepKey;
  icon: LucideIcon;
  name: string;
  // the small words under the number
  unit: string;
  value?: number;
  // printed after the number in a quieter weight, the "/64" of the reach
  outOf?: number;
  loading: boolean;
  // set on the refresh where the number moved
  change?: Change;
  changeKey?: number;
  // where the whole step leads
  target: { href: string; label: string };
  goTo: BandData["goTo"];
  // the line under the number: a sparkline with its growth, or the coverage bar
  trend?: React.ReactNode;
  note?: React.ReactNode;
  // drawn at the right of the number (the small map)
  aside?: React.ReactNode;
  popover?: React.ReactNode;
  // false when only the four totals are known: the lines under them take no room then
  roomy: boolean;
  // the hairline under the step: how far along to the next round number
  milestone?: { label: string; pct: number } | null;
  // "Milestone reached: 100 donors", while it is being celebrated
  cheer?: string | null;
}

// one step of the flow: its icon on the rail, the number, the trend and one sentence.
// all four are built here, so they are the same size and line up.
// the whole step is one link, laid over it; the name (the breakdown) and the sparkline sit above the link
function Step({ index, step, icon: Icon, name, unit, value, outOf, loading, change, changeKey, target, goTo, trend, note, aside, popover, roomy, milestone, cheer }: StepProps) {
  const last = index === 3;
  const Arrow = STEP_ARROW[step];

  return (
    // four rows shared by the whole line of steps (subgrid): rail, numbers, sentence, milestone. so each kind of
    // line sits level across the band, however the words wrap
    <li className="group/step isolate row-span-4 grid min-w-0 grid-cols-1 grid-rows-subgrid">
      {/* the rail: this step's icon, then a hairline that runs to the next one */}
      <div aria-hidden className={cn("flex h-9 items-center", index > 1 && "max-lg:mt-10")}>
        <span className="grid size-9 shrink-0 place-items-center rounded-full border border-foreground/30 bg-card text-foreground transition-colors duration-200 group-has-[[data-step-link]:hover]/step:border-foreground motion-reduce:transition-none">
          <Icon className="size-4" strokeWidth={1.75} />
        </span>
        {!last && (
          <>
            <span className="band-line relative ml-3 h-px flex-1 bg-border">
              <span className="band-track" style={{ animationDelay: `${TRAVEL_DELAY[index]}s` }} />
            </span>
            {/* on phones the second step ends the row, so its line turns down to the next row */}
            {index === 1 && (
              <span className="relative mr-1 block h-7 w-4 shrink-0 lg:hidden">
                <svg viewBox="0 0 16 28" className="block size-full overflow-visible" fill="none" strokeLinecap="round" strokeLinejoin="round">
                  <path d={TURN} className="stroke-border" strokeWidth={1} />
                  <path d="M7 25L10 28L13 25" className="stroke-muted-foreground" strokeWidth={1.5} />
                </svg>
                <span className="band-turn" style={{ offsetPath: `path("${TURN}")`, animationDelay: `${TURN_DELAY}s` }} />
              </span>
            )}
            <ChevronRight className={cn("mr-2 -ml-1.5 size-4 text-muted-foreground", index === 1 && "hidden lg:block")} strokeWidth={1.5} />
          </>
        )}
      </div>

      {/* the link and its tint lie over the three rows under the rail */}
      <Link
        href={target.href}
        aria-label={target.label}
        data-step-link
        onClick={(e) => goTo(step, e)}
        className="peer relative z-[1] col-start-1 row-start-2 row-end-5 mt-2 -mb-2 mr-3 -ml-2 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring sm:mr-4 sm:-ml-3"
      />
      {/* the tint under a step the pointer is on */}
      <span
        aria-hidden
        className="-z-10 col-start-1 row-start-2 row-end-5 mt-2 -mb-2 mr-3 -ml-2 rounded-xl bg-accent opacity-0 transition-opacity duration-200 peer-hover:opacity-60 motion-reduce:transition-none sm:mr-4 sm:-ml-3"
      />

      <div className="col-start-1 row-start-2 mt-4 flex min-w-0 flex-col pr-4 sm:pr-6">
        <div className="flex items-end justify-between gap-3 py-1.5 sm:justify-start sm:gap-6">
          <div className="flex min-w-0 flex-col">
            {popover ? (
              <BandPopover
                trigger={
                  <>
                    {name}
                    <ChevronDown
                      aria-hidden
                      className="size-3.5 transition-transform duration-150 group-data-[state=open]/band:rotate-180 motion-reduce:transition-none"
                    />
                    <span className="sr-only">, show the breakdown</span>
                  </>
                }
              >
                {popover}
              </BandPopover>
            ) : (
              <span className="eyebrow">{name}</span>
            )}
            <span className={cn("mt-2 flex w-fit items-baseline gap-1 text-4xl leading-none font-semibold tracking-tight text-foreground", cheer && "band-cheer")}>
              {loading ? (
                <Skeleton className="h-9 w-20" />
              ) : typeof value === "number" ? (
                <>
                  <LiveNumber value={value} format={formatCount} delay={index * 0.08} change={change} changeKey={changeKey} />
                  {outOf !== undefined && (
                    <span className="text-xl leading-none font-medium tracking-normal text-muted-foreground">
                      <span aria-hidden>/</span>
                      <span className="sr-only"> of </span>
                      {formatCount(outOf)}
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
            <span className="mt-1.5 text-sm text-muted-foreground">
              {unit}{" "}
              <Arrow
                aria-hidden
                className={cn(
                  "mb-0.5 inline size-3.5 opacity-60 transition-[opacity,translate,color] duration-200 group-has-[[data-step-link]:focus-visible]/step:opacity-100 group-has-[[data-step-link]:hover]/step:text-foreground group-has-[[data-step-link]:hover]/step:opacity-100 motion-reduce:transition-none",
                  Arrow === ArrowRight && "group-has-[[data-step-link]:hover]/step:translate-x-0.5",
                  Arrow === ArrowDown && "group-has-[[data-step-link]:hover]/step:translate-y-0.5",
                  Arrow === ArrowUp && "group-has-[[data-step-link]:hover]/step:-translate-y-0.5",
                )}
              />
            </span>
          </div>
          {aside}
        </div>
        {/* with the full numbers both lines keep their height when empty, so the four steps stay level */}
        {(roomy || trend) && (
          <div className="mt-3 flex min-h-10 flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-muted-foreground">{trend}</div>
        )}
      </div>
      {(roomy || note) && <p className="col-start-1 row-start-3 min-h-8 min-w-0 pt-2 pr-4 text-sm text-foreground sm:pr-6">{note}</p>}
      {milestone && (
        <div data-band-milestone className="col-start-1 row-start-4 flex min-w-0 flex-col gap-1.5 pt-3 pr-4 sm:pr-6">
          <span aria-hidden className="block h-0.5 max-w-44 overflow-hidden rounded-full bg-border">
            <span
              className="block h-full rounded-full bg-success transition-[width] duration-700 ease-out motion-reduce:transition-none"
              style={{ width: `${cheer ? 100 : Math.round(milestone.pct * 100)}%` }}
            />
          </span>
          {cheer ? (
            <span key="cheer" className="band-swap text-[0.8125rem] leading-snug font-medium text-success">
              {cheer}
            </span>
          ) : (
            <span className="text-[0.8125rem] leading-snug text-balance text-muted-foreground">{milestone.label}</span>
          )}
        </div>
      )}
    </li>
  );
}

interface TrendProps {
  points: SparkPoint[];
  growth: string | null;
  compare: BandView["donors"]["compare"];
  label: string;
  series: string;
  delay: number;
}

// the sparkline, then the "+N" line for the chosen range and how this month compares with the last.
// every sentence is printed as the hook gives it
function Trend({ points, growth, compare, label, series, delay }: TrendProps) {
  return (
    <>
      <Sparkline points={points} label={label} series={series} delay={delay} />
      {(growth || compare) && (
        <span className="flex min-w-0 flex-col gap-0.5 leading-snug">
          {growth && (
            <span key={growth} className="band-swap">
              {growth}
            </span>
          )}
          {compare && (
            <span data-band-compare={compare.direction} className={cn("text-[0.8125rem]", compare.tone === "positive" && "font-medium text-success")}>
              {compare.text}
            </span>
          )}
        </span>
      )}
    </>
  );
}

// the band under the hero. it reads as one flow: donors, the requests they answer, the donations that
// came of them, and how far across the country it reaches. plain props in, so any data can be shown
export default function StatsBand({ data, regionSize, unit }: { data: BandData; regionSize: number; unit: string }) {
  const { view, basics, loading, range, ranges, setRange, goTo, celebrate } = data;
  const rangeLabel = ranges.find((r) => r.value === range)?.label ?? "";
  const [bandRef, onScreen, seen] = useOnScreen();
  const story = `From donor to ${unit.replace(/s$/, "")}`;
  // a milestone waits until the band has been on screen, plays once, and is then put away
  const cheer = seen ? celebrate.milestone : null;
  const cheerKey = cheer ? `${cheer.key}-${cheer.reached}` : null;
  const dismiss = useRef(celebrate.dismiss);
  useEffect(() => {
    dismiss.current = celebrate.dismiss;
  });
  useEffect(() => {
    if (!cheerKey) return;
    const id = window.setTimeout(() => dismiss.current(), CHEER_MS);
    return () => window.clearTimeout(id);
  }, [cheerKey]);
  const shortage = view?.donors.shortage;
  const hint = view?.donors.shortageHint;
  const most = Math.max(1, ...(shortage ?? []).flatMap((g) => [g.available, g.open]));
  const key = view?.changeKey;
  const missing = view?.reach.missing ?? [];
  const covered = view ? regionSize - missing.length : basics?.covered;
  const open = view?.requests.breakdown.find((b) => b.key === "pending")?.count ?? 0;
  const roomy = Boolean(view) || loading;
  const groups = view?.donors.byGroup.filter((g) => g.count > 0).length ?? 0;
  const statusTotal = view?.requests.breakdown.reduce((sum, b) => sum + b.count, 0) ?? 0;

  return (
    <section ref={bandRef} aria-label="Numbers so far" data-live={onScreen} className="band border-t bg-card">
      <div className="wrap py-8 md:py-10">
        {/* on phones the switch takes its own row under the title */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <p className="eyebrow mr-auto">{story}</p>
          <p className="order-2 min-h-5 text-right text-[0.8125rem] text-muted-foreground sm:order-3">{view?.updated}</p>
          {view && (
            // phones: the switch and the share button share the second row
            <div className="order-3 flex w-full items-center justify-between gap-3 sm:contents">
              <div className="sm:order-2">
                <RangeSwitch value={range} options={ranges} onChange={setRange} label="Time range of the trend lines" />
              </div>
              {view.share && <ShareImpact share={view.share} story={story} className="sm:order-4" />}
            </div>
          )}
        </div>
        <span role="status" className="sr-only">
          {cheer?.text}
        </span>

        <ol className="mt-7 grid grid-cols-2 lg:grid-cols-4">
          <Step
            index={0}
            step="donors"
            target={view?.donors.target ?? STEP_TARGETS.donors}
            goTo={goTo}
            change={view?.donors.change}
            changeKey={key}
            icon={UsersRound}
            name="Donors"
            unit="registered"
            value={view?.donors.value ?? basics?.donors}
            loading={loading}
            roomy={roomy}
            trend={view && <Trend points={view.donors.points} growth={view.donors.growth} compare={view.donors.compare} label={`New donors, ${rangeLabel.toLowerCase()}`} series={range} delay={0} />}
            milestone={view?.donors.milestone}
            cheer={cheer?.key === "donors" ? cheer.text : null}
            note={
              hint ? (
                // red ink only when a group is short: red means blood is needed
                <span data-band-short={hint.short} className={cn("inline-flex items-baseline gap-2", hint.short ? "text-primary" : "text-muted-foreground")}>
                  {hint.short && <span aria-hidden className="size-1.5 shrink-0 -translate-y-0.5 rounded-full bg-primary" />}
                  {hint.text}
                </span>
              ) : (
                view && groups > 0 && (groups === 8 ? "Across all 8 blood groups" : `Across ${groups} of 8 blood groups`)
              )
            }
            popover={
              view && (
                <>
                  <PopoverTitle className="heading-card text-base">Donors by blood group</PopoverTitle>
                  {shortage ? (
                    <>
                      <p aria-hidden className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1.5">
                          <span className="h-1 w-3 rounded-full bg-foreground/80" />
                          Donors ready
                        </span>
                        <span className="flex items-center gap-1.5">
                          <span className="h-1 w-3 rounded-full bg-muted-foreground/45" />
                          Open requests
                        </span>
                      </p>
                      <ul className="flex flex-col gap-2">
                        {shortage.map((g) => (
                          <li key={g.bloodGroup} data-band-group={g.short ? "short" : "covered"} className="grid grid-cols-[1.75rem_1fr_auto_2.25rem] items-center gap-x-2.5">
                            <span aria-hidden className="text-xs font-semibold">
                              {g.label}
                            </span>
                            {/* two thin bars on one scale: donors ready above, open requests below */}
                            <span aria-hidden className="flex flex-col gap-0.5">
                              <span className="h-1 rounded-full bg-foreground/80" style={{ width: g.available ? `${Math.max(3, (g.available / most) * 100)}%` : 0 }} />
                              <span className="h-1 rounded-full bg-muted-foreground/45" style={{ width: g.open ? `${Math.max(3, (g.open / most) * 100)}%` : 0 }} />
                            </span>
                            <span aria-hidden className="text-right text-xs tabular-nums">
                              <span className="font-semibold">{formatCount(g.available)}</span>
                              <span className="text-muted-foreground"> · {formatCount(g.open)}</span>
                            </span>
                            <span aria-hidden className="text-right text-[0.6875rem] leading-none font-semibold text-primary">
                              {g.badge}
                            </span>
                            <span className="sr-only">
                              {g.label}: {g.text}
                              {g.badge && `, ${g.badge.toLowerCase()}`}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : (
                    <ul className="grid grid-cols-8 gap-1.5">
                      {view.donors.byGroup.map((g) => (
                        <li key={g.bloodGroup} className="flex flex-col items-center gap-1">
                          <span aria-hidden className="text-xs text-muted-foreground tabular-nums">
                            {formatCount(g.count)}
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
                  )}
                </>
              )
            }
          />

          <Step
            index={1}
            step="requests"
            target={view?.requests.target ?? STEP_TARGETS.requests}
            goTo={goTo}
            change={view?.requests.change}
            changeKey={key}
            icon={HandHeart}
            name="Requests"
            unit="posted"
            value={view?.requests.value ?? basics?.requests}
            loading={loading}
            roomy={roomy}
            trend={
              view && <Trend points={view.requests.points} growth={view.requests.growth} compare={view.requests.compare} label={`Requests posted, ${rangeLabel.toLowerCase()}`} series={range} delay={0.08} />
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
                          {formatCount(b.count)}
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
            step="donations"
            target={view?.donations.target ?? STEP_TARGETS.donations}
            goTo={goTo}
            change={view?.donations.change}
            changeKey={key}
            icon={Droplet}
            name="Donations"
            unit="completed"
            value={view?.donations.value ?? basics?.donations}
            loading={loading}
            roomy={roomy}
            trend={
              view && (
                <Trend points={view.donations.points} growth={view.donations.growth} compare={view.donations.compare} label={`Donations completed, ${rangeLabel.toLowerCase()}`} series={range} delay={0.16} />
              )
            }
            milestone={view?.donations.milestone}
            cheer={cheer?.key === "donations" ? cheer.text : null}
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
            step="reach"
            target={view?.reach.target ?? STEP_TARGETS.reach}
            goTo={goTo}
            change={view?.reach.change}
            changeKey={key}
            icon={MapPinned}
            name="Reach"
            unit={`${unit} covered`}
            value={view?.reach.value ?? covered}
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
            note={view && (missing.length ? `${formatCount(missing.length)} still to reach` : "Every one is covered")}
            popover={
              view && (
                <>
                  <PopoverTitle className="heading-card text-base">{view.reach.label}</PopoverTitle>
                  <div className="flex items-start gap-4">
                    <CoverageMap covered={view.reach.covered} className="h-28 w-[88px]" />
                    <div className="flex min-w-0 flex-col gap-2">
                      <p>
                        {missing.length > 2
                          ? `${formatCount(missing.length)} ${unit} have no donor yet.`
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

// true while the band is on screen: the travelling dot rests when nobody can see it
function useOnScreen() {
  const ref = useRef<HTMLElement>(null);
  const [on, setOn] = useState(false);
  // stays true once the band has been seen
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const watch = new IntersectionObserver(([entry]) => {
      setOn(entry.isIntersecting);
      if (entry.isIntersecting) setSeen(true);
    });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  return [ref, on, seen] as const;
}
