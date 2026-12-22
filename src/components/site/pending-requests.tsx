"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { HeartHandshake } from "lucide-react";
import BloodGroupSelect from "@/components/forms/blood-group-select";
import EmptyState from "@/components/shared/empty-state";
import ErrorState from "@/components/shared/error-state";
import PaginationBar from "@/components/shared/pagination-bar";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { endpoints, errorMessage } from "@/lib/api";
import { URGENCIES, URGENCY_LABEL } from "@/lib/constants";
import { districts } from "@/lib/geo";
import { readFilters } from "@/lib/url-filters";
import RequestCard from "./request-card";

// useSearchParams needs a suspense boundary on a static page
export default function PendingRequests() {
  return (
    <Suspense fallback={<RequestsList initial={{ bloodGroup: "", districtId: "", urgency: "" }} />}>
      <RequestsFromUrl />
    </Suspense>
  );
}

// "Blood needed now" on the home page links here with ?bloodGroup=O-
function RequestsFromUrl() {
  const { bloodGroup, districtId, urgency } = readFilters(useSearchParams());
  return <RequestsList key={`${bloodGroup}|${districtId}|${urgency}`} initial={{ bloodGroup, districtId, urgency }} />;
}

function RequestsList({ initial }: { initial: { bloodGroup: string; districtId: string; urgency: string } }) {
  const [bloodGroup, setBloodGroup] = useState(initial.bloodGroup);
  const [districtId, setDistrictId] = useState(initial.districtId);
  const [urgency, setUrgency] = useState(initial.urgency);
  const [page, setPage] = useState(1);

  const query = useQuery({
    queryKey: ["requests", "pending", bloodGroup, districtId, urgency, page],
    queryFn: () => endpoints.pendingRequests({ bloodGroup, districtId, urgency, page, limit: 12 }),
    placeholderData: keepPreviousData,
  });
  const rows = query.data?.data ?? [];

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-[repeat(3,minmax(0,14rem))_1fr] sm:items-end">
        <BloodGroupSelect
          allowAny
          value={bloodGroup}
          onChange={(v) => {
            setBloodGroup(v);
            setPage(1);
          }}
        />
        <div className="grid gap-2">
          <Label htmlFor="filter-district">District</Label>
          <Select
            value={districtId || "all"}
            onValueChange={(v) => {
              setDistrictId(v === "all" ? "" : v);
              setPage(1);
            }}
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
            onValueChange={(v) => {
              setUrgency(v === "all" ? "" : v);
              setPage(1);
            }}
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
        {query.data && (
          <p className="text-muted-foreground sm:col-span-3 lg:col-span-1 lg:text-right">
            <span className="font-semibold text-foreground">{query.data.meta.total}</span> waiting for a donor
          </p>
        )}
      </div>

      {query.isPending ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Loading requests">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-[19rem] rounded-xl" />
          ))}
        </div>
      ) : query.isError ? (
        <ErrorState message={errorMessage(query.error)} onRetry={() => query.refetch()} />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={<HeartHandshake className="size-5" />}
          title="No pending requests right now"
          description={bloodGroup || districtId || urgency ? "Try another blood group, district or urgency." : "Every request has found a donor. Check back later."}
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
