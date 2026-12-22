"use client";

import { Suspense } from "react";
import Link from "next/link";
import { HeartHandshake, X } from "lucide-react";
import BloodGroupSelect from "@/components/forms/blood-group-select";
import EmptyState from "@/components/shared/empty-state";
import ErrorState from "@/components/shared/error-state";
import PaginationBar from "@/components/shared/pagination-bar";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useRequestsPage } from "@/hooks/use-requests-page";
import { errorMessage } from "@/lib/api";
import { URGENCIES, URGENCY_LABEL } from "@/lib/constants";
import { districts } from "@/lib/geo";
import RequestCard from "./request-card";

// useSearchParams needs a suspense boundary on a static page
export default function PendingRequests() {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <RequestsList />
    </Suspense>
  );
}

function ListSkeleton() {
  return (
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Loading requests">
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} className="h-[19rem] rounded-xl" />
      ))}
    </div>
  );
}

// filters, sort and page come from the address, so "Blood needed now" can link here with ?bloodGroup=O-
function RequestsList() {
  const { query, rows, filters, setFilter, clear, sort, setSort, sorts, setPage, strip, chips, empty } = useRequestsPage();
  const { bloodGroup, districtId, urgency } = filters;

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 sm:items-end lg:grid-cols-4">
        <BloodGroupSelect
          allowAny
          value={bloodGroup}
          onChange={(v) => setFilter("bloodGroup", v)}
        />
        <div className="grid gap-2">
          <Label htmlFor="filter-district">District</Label>
          <Select
            value={districtId || "all"}
            onValueChange={(v) => setFilter("districtId", v === "all" ? "" : v)}
          >
            <SelectTrigger id="filter-district" className="w-full">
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
        </div>
        <div className="grid gap-2">
          <Label htmlFor="filter-urgency">Urgency</Label>
          <Select
            value={urgency || "all"}
            onValueChange={(v) => setFilter("urgency", v === "all" ? "" : v)}
          >
            <SelectTrigger id="filter-urgency" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Any urgency</SelectItem>
              {URGENCIES.map((u) => (
                <SelectItem key={u} value={u}>
                  {URGENCY_LABEL[u]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="sort-requests">Sort by</Label>
          <Select value={sort} onValueChange={(v) => setSort(v as typeof sort)}>
            <SelectTrigger id="sort-requests" className="w-full">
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
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {query.data && (
          <p className="text-muted-foreground">
            <span className="font-semibold text-foreground">{query.data.meta.total}</span> waiting for a donor
            {strip && <span className="sr-only">. {strip.text}</span>}
          </p>
        )}
        {chips.length > 0 && (
          <ul className="flex flex-wrap gap-2" aria-label="Active filters">
            {chips.map((c) => (
              <li key={c.key}>
                <button
                  type="button"
                  onClick={c.remove}
                  className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm hover:border-foreground"
                  aria-label={`Remove filter ${c.label}`}
                >
                  {c.label} <X className="size-3.5" aria-hidden />
                </button>
              </li>
            ))}
            {chips.length > 1 && (
              <li>
                <button type="button" onClick={clear} className="px-1 py-1 text-sm underline underline-offset-4">
                  Clear all
                </button>
              </li>
            )}
          </ul>
        )}
      </div>

      {query.isPending ? (
        <ListSkeleton />
      ) : query.isError ? (
        <ErrorState message={errorMessage(query.error)} onRetry={() => query.refetch()} />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={<HeartHandshake className="size-5" />}
          title={empty.title}
          description={empty.description}
          action={
            <Button asChild variant="outline" size="sm">
              <Link href={empty.action.href}>{empty.action.label}</Link>
            </Button>
          }
        />
      ) : (
        <div className={`grid gap-5 md:grid-cols-2 lg:grid-cols-3 ${query.isPlaceholderData ? "opacity-60" : ""}`}>
          {rows.map((r, i) => (
            <RequestCard key={r._id} request={r} index={i} />
          ))}
        </div>
      )}
      <PaginationBar meta={query.data?.meta} onPage={setPage} />
    </div>
  );
}
