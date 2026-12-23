"use client";

import Link from "next/link";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { PlusCircle, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import EmptyState from "@/components/shared/empty-state";
import ErrorState from "@/components/shared/error-state";
import PaginationBar from "@/components/shared/pagination-bar";
import { Button } from "@/components/ui/button";
import { endpoints, errorMessage } from "@/lib/api";
import { PAGE_SIZE, REQUEST_STATUSES, STATUS_LABEL, URGENCIES, URGENCY_LABEL } from "@/lib/constants";
import { useRequestCounts } from "@/hooks/use-header-counts";
import { requestChips } from "@/lib/header-chips";
import PageHeader from "./page-header";
import RequestTable, { type TableMode } from "./request-table";
import { ListSkeleton } from "./skeletons";
import StatusFilter from "./status-filter";

const urgencyOptions = URGENCIES.map((u) => ({ value: u, label: URGENCY_LABEL[u] }));

const statusOptions = REQUEST_STATUSES.map((s) => ({ value: s, label: STATUS_LABEL[s] }));

// "mine" for my donation requests, "all" for the admin / volunteer page
// the page header lives here too, so its count chips share the status filter with the table
export default function RequestList({ scope, mode, title }: { scope: "mine" | "all"; mode: TableMode; title: string }) {
  const [status, setStatus] = useState("");
  const [urgency, setUrgency] = useState("");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [term, setTerm] = useState("");

  const query = useQuery({
    queryKey: ["requests", scope, status, urgency, term, page],
    queryFn: () =>
      scope === "mine"
        ? endpoints.myRequests({ status, urgency, page, limit: PAGE_SIZE })
        : endpoints.allRequests({ status, urgency, search: term, page, limit: PAGE_SIZE }),
    placeholderData: keepPreviousData,
  });

  const rows = query.data?.data ?? [];
  const counts = useRequestCounts(scope);

  const filtered = Boolean(status || urgency || term);

  return (
    <>
      <PageHeader
        title={title}
        chips={requestChips(counts, status)}
        chipsLabel="Filter requests by status"
        onChip={(v) => {
          setStatus(v);
          setPage(1);
        }}
        action={
          scope === "mine" ? (
            <Button asChild>
              <Link href="/dashboard/create-donation-request">
                <PlusCircle aria-hidden /> New request
              </Link>
            </Button>
          ) : undefined
        }
      />
      {/* the table toolbar, the table and the pages share one frame */}
      <div className="overflow-hidden rounded-xl border bg-card">
        <div className="flex flex-col gap-2.5 border-b p-3 sm:flex-row sm:flex-wrap sm:items-center sm:px-4">
          {scope === "all" && (
            <form
              className="relative w-full sm:w-72"
              onSubmit={(e) => {
                e.preventDefault();
                setTerm(search.trim());
                setPage(1);
              }}
            >
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search recipient, requester or hospital"
                className="pl-9"
                aria-label="Search requests"
              />
            </form>
          )}
          <StatusFilter
            value={status}
            options={statusOptions}
            onChange={(v) => {
              setStatus(v);
              setPage(1);
            }}
          />
          <StatusFilter
            value={urgency}
            options={urgencyOptions}
            label="Filter by urgency"
            allLabel="Any urgency"
            onChange={(v) => {
              setUrgency(v);
              setPage(1);
            }}
          />
          {query.data && (
            <p className="px-1 text-sm text-muted-foreground tabular-nums sm:ml-auto" aria-live="polite">
              <span className="font-semibold text-foreground">{query.data.meta.total.toLocaleString()}</span>{" "}
              {query.data.meta.total === 1 ? "request" : "requests"}
            </p>
          )}
        </div>
        {query.isPending ? (
          <ListSkeleton rows={6} cols={7} />
        ) : query.isError ? (
          <div className="p-4">
            <ErrorState message={errorMessage(query.error)} onRetry={() => query.refetch()} />
          </div>
        ) : rows.length === 0 ? (
          <EmptyState
            className="rounded-none border-0"
            title={
              status && !urgency && !term
                ? `No ${STATUS_LABEL[status as keyof typeof STATUS_LABEL].toLowerCase()} requests`
                : filtered
                  ? "No requests match these filters"
                  : "No donation requests yet"
            }
            description={
              filtered
                ? "Try another status, urgency or search."
                : scope === "mine"
                  ? "Requests you create will show up here."
                  : "When someone posts a request it will show up here."
            }
            action={
              scope === "mine" && !filtered ? (
                <Button asChild size="sm">
                  <Link href="/dashboard/create-donation-request">
                    <PlusCircle /> Create request
                  </Link>
                </Button>
              ) : undefined
            }
          />
        ) : (
          <div className={query.isPlaceholderData ? "opacity-60 transition-opacity" : undefined}>
            <RequestTable requests={rows} mode={mode} framed={false} />
          </div>
        )}
        <PaginationBar meta={query.data?.meta} onPage={setPage} className="border-t px-4 py-3" />
      </div>
    </>
  );
}
