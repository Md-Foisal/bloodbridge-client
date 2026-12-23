"use client";

import Link from "next/link";
import { Suspense, useRef } from "react";
import { HeartHandshake, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { region } from "@/components/home/map/current";
import { distanceKm, findPoint } from "@/components/home/map/region";
import ErrorState from "@/components/shared/error-state";
import PaginationBar from "@/components/shared/pagination-bar";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { errorMessage } from "@/lib/api";
import { BLOOD_GROUPS, URGENCIES, URGENCY_LABEL } from "@/lib/constants";
import { districts } from "@/lib/geo";
import type { DonationRequest } from "@/lib/types";
import Chip from "./chip";
import RequestCard, { RequestCardSkeleton } from "./request-card";
import RequestsHeader from "./requests-header";
import { useRequestsPage } from "@/hooks/use-requests-page";

const pill = "h-9 rounded-full pr-3 pl-3.5 font-medium data-[size=default]:h-9";
const picked = "border-foreground bg-foreground text-background dark:bg-foreground dark:hover:bg-foreground [&_svg]:text-background";
const row = "grid gap-2 sm:grid-cols-[6.5rem_minmax(0,1fr)] sm:items-center sm:gap-4";
const grid = "grid gap-5 md:grid-cols-2 lg:grid-cols-3";

// the whole requests page under the site header. the hook reads the link, so it needs a suspense boundary on a static page
export default function PendingRequests() {
  return (
    <Suspense
      fallback={
        <>
          <RequestsHeader loading />
          <div className="wrap py-10 md:py-14">
            <LoadingGrid />
          </div>
        </>
      }
    >
      <RequestsFromUrl />
    </Suspense>
  );
}

function LoadingGrid() {
  return (
    <div className={grid} aria-busy="true" aria-label="Loading requests">
      {Array.from({ length: 6 }).map((_, i) => (
        <RequestCardSkeleton key={i} />
      ))}
    </div>
  );
}

function RequestsFromUrl() {
  const page = useRequestsPage();
  const { filters, setFilter, clear, sort, setSort, sorts, query, rows, meta, chips, lanes } = page;
  const top = useRef<HTMLDivElement>(null);
  const laned = lanes.critical.length > 0 && lanes.rest.length > 0;

  return (
    <>
      <RequestsHeader strip={page.strip} openDistricts={page.openDistricts} loading={query.isPending} urgency={filters.urgency} onUrgency={(u) => setFilter("urgency", filters.urgency === u ? "" : u)} />
      <div className="wrap space-y-8 py-10 md:py-14">
        <div ref={top} className="scroll-mt-24 space-y-4">
          <div role="group" aria-labelledby="filter-group" className={row}>
            <p id="filter-group" className="eyebrow">
              Blood group
            </p>
            <div className="flex flex-wrap gap-2">
              <Chip on={!filters.bloodGroup} onClick={() => setFilter("bloodGroup", "")}>
                Any
              </Chip>
              {BLOOD_GROUPS.map((g) => (
                <Chip key={g} on={filters.bloodGroup === g} onClick={() => setFilter("bloodGroup", filters.bloodGroup === g ? "" : g)}>
                  {g.replace("-", "−")}
                </Chip>
              ))}
            </div>
          </div>

          <div role="group" aria-labelledby="filter-urgency" className={row}>
            <p id="filter-urgency" className="eyebrow">
              Urgency
            </p>
            <div className="flex flex-wrap gap-2">
              <Chip on={!filters.urgency} onClick={() => setFilter("urgency", "")}>
                Any
              </Chip>
              {URGENCIES.map((u) => (
                <Chip key={u} on={filters.urgency === u} onClick={() => setFilter("urgency", filters.urgency === u ? "" : u)}>
                  {u !== "normal" && (
                    <span aria-hidden className={`size-1.5 rounded-full ${filters.urgency === u ? "bg-current" : u === "critical" ? "bg-primary" : "bg-warn"}`} />
                  )}
                  {URGENCY_LABEL[u]}
                </Chip>
              ))}
            </div>
          </div>

          <div className={row}>
            <p className="eyebrow" aria-hidden>
              Place, order
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <Select value={filters.districtId || "all"} onValueChange={(v) => setFilter("districtId", v === "all" ? "" : v)}>
                <SelectTrigger aria-label="District" className={`${pill} ${filters.districtId ? picked : ""}`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="max-h-72">
                  <SelectItem value="all">Any district</SelectItem>
                  {districts.map((d) => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={sort} onValueChange={(v) => setSort(v as typeof sort)}>
                <SelectTrigger aria-label="Sort by" className={pill}>
                  <span className="font-normal text-muted-foreground">Sort</span>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {sorts.map((s) => (
                    <SelectItem key={s.value} value={s.value}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex min-h-12 flex-wrap items-center gap-x-4 gap-y-2 border-t pt-4">
            <p role="status" className="text-muted-foreground">
              {meta && (
                <>
                  <span className="font-semibold text-foreground">{meta.total}</span> waiting for a donor
                </>
              )}
            </p>
            {chips.length > 0 && (
              <ul aria-label="Filters in use" className="flex flex-wrap items-center gap-2">
                {chips.map((c) => (
                  <li key={c.key}>
                    <button
                      type="button"
                      onClick={c.remove}
                      aria-label={`Remove filter ${c.label}`}
                      className="inline-flex h-8 items-center gap-1 rounded-full bg-muted pr-2 pl-3 text-sm font-medium outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      {c.label}
                      <X className="size-3.5 text-muted-foreground" aria-hidden />
                    </button>
                  </li>
                ))}
                <li>
                  <Button variant="ghost" size="sm" onClick={clear}>
                    Clear all
                  </Button>
                </li>
              </ul>
            )}
          </div>
        </div>

        {query.isPending ? (
          <LoadingGrid />
        ) : query.isError ? (
          <ErrorState message={errorMessage(query.error)} onRetry={() => query.refetch()} />
        ) : rows.length === 0 ? (
          <NoRequests page={page} />
        ) : laned ? (
          <div className={`space-y-10 ${query.isPlaceholderData ? "opacity-60" : ""}`}>
            <Lane id="lane-critical" title="Critical" note="Needed first" rows={lanes.critical} critical />
            <Lane id="lane-rest" title="Other open requests" rows={lanes.rest} />
          </div>
        ) : (
          <LiveGrid rows={rows} className={query.isPlaceholderData ? "opacity-60" : undefined} />
        )}
        <PaginationBar
          meta={meta}
          onPage={(p) => {
            page.setPage(p);
            top.current?.scrollIntoView({ block: "start" });
          }}
        />
      </div>
    </>
  );
}

// the cards, kept live like the home page: on each refresh a request that was taken or canceled fades out, the others
// slide into place and a new one rises in (the card's own reveal). reduced motion: a plain swap
function LiveGrid({ rows, headingLevel, className }: { rows: DonationRequest[]; headingLevel?: "h2" | "h3"; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <div className={`relative ${grid} ${className ?? ""}`}>
      <AnimatePresence initial={false} mode="popLayout">
        {rows.map((r, i) => (
          <motion.div
            key={r._id}
            layout={reduce ? false : "position"}
            exit={{ opacity: 0, scale: reduce ? 1 : 0.97 }}
            transition={{ duration: reduce ? 0 : 0.35, ease: [0.22, 0.61, 0.36, 1] }}
            className="min-w-0"
          >
            <RequestCard request={r} index={i} headingLevel={headingLevel} />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

// one group of cards under a small title. the critical lane comes first when the list is in "most urgent" order
function Lane({ id, title, note, rows, critical }: { id: string; title: string; note?: string; rows: DonationRequest[]; critical?: boolean }) {
  return (
    <section aria-labelledby={id}>
      <div className="mb-5 flex items-center gap-3">
        {critical && <span aria-hidden className="size-2.5 rounded-full bg-primary" />}
        <h2 id={id} className="heading-card">
          {title}
        </h2>
        <p className="text-muted-foreground">
          {rows.length}
          {note ? ` · ${note}` : ""}
        </p>
        <span aria-hidden className="h-px flex-1 bg-border" />
      </div>
      <LiveGrid rows={rows} headingLevel="h3" />
    </section>
  );
}

// nothing on the list: say why, show where the nearest open requests are, and offer to post one
function NoRequests({ page }: { page: ReturnType<typeof useRequestsPage> }) {
  const { empty, filters, clear, openDistricts } = page;
  const here = findPoint(region, filters.districtId);
  // the closest districts that do have an open request, when a district was picked
  const near = here
    ? (openDistricts ?? [])
        .flatMap((id) => {
          const point = findPoint(region, id);
          return point && id !== here.id
            ? [
                {
                  id,
                  name: point.name,
                  km: Math.round(distanceKm(here, point)),
                },
              ]
            : [];
        })
        .sort((a, b) => a.km - b.km)
        .slice(0, 3)
    : [];

  return (
    <div className="rounded-xl border border-dashed bg-card px-6 py-12 text-center sm:py-14">
      <div aria-hidden className="mx-auto flex size-10 items-center justify-center rounded-lg border text-muted-foreground">
        <HeartHandshake className="size-[1.125rem]" />
      </div>
      <h2 className="heading-card mt-4">{empty.title}</h2>
      <p className="mx-auto mt-2 max-w-md leading-relaxed text-muted-foreground">{empty.description}</p>

      {near.length > 0 && (
        <div className="mx-auto mt-6 max-w-md border-t pt-5">
          <p className="eyebrow">Open requests nearby</p>
          <ul className="mt-3 flex flex-wrap justify-center gap-2">
            {near.map((n) => (
              <li key={n.id}>
                <Link
                  href={`/donation-requests?districtId=${n.id}`}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-input bg-card px-3.5 text-sm font-medium hover:bg-muted dark:bg-input/15 dark:hover:bg-input/25"
                >
                  {n.name} <span className="font-normal text-muted-foreground">{n.km} km</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Button asChild size="lg" className="w-full sm:w-auto">
          <Link href={empty.action.href}>{empty.action.label}</Link>
        </Button>
        {empty.filtered && (
          <Button variant="outline" size="lg" className="w-full sm:w-auto" onClick={clear}>
            Clear filters
          </Button>
        )}
      </div>
      <p className="mt-4 text-sm text-muted-foreground">Posting needs an account. You are asked to log in first.</p>
    </div>
  );
}
