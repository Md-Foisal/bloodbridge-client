"use client";

import Link from "next/link";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { PlusCircle, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import EmptyState from "@/components/shared/empty-state";
import ErrorState from "@/components/shared/error-state";
import PaginationBar from "@/components/shared/pagination-bar";
import TableSkeleton from "@/components/shared/table-skeleton";
import { Button } from "@/components/ui/button";
import { endpoints, errorMessage } from "@/lib/api";
import { PAGE_SIZE, REQUEST_STATUSES, STATUS_LABEL, URGENCIES, URGENCY_LABEL } from "@/lib/constants";
import RequestTable, { type TableMode } from "./request-table";
import StatusFilter from "./status-filter";

const urgencyOptions = URGENCIES.map((u) => ({ value: u, label: URGENCY_LABEL[u] }));

const statusOptions = REQUEST_STATUSES.map((s) => ({ value: s, label: STATUS_LABEL[s] }));

// "mine" for my donation requests, "all" for the admin / volunteer page
export default function RequestList({ scope, mode }: { scope: "mine" | "all"; mode: TableMode }) {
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

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {scope === "all" && (
          <form
            className="relative w-full sm:max-w-xs"
            onSubmit={(e) => {
              e.preventDefault();
              setTerm(search.trim());
              setPage(1);
            }}
          >
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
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
        {query.data && <p className="text-sm text-muted-foreground sm:ml-auto">{query.data.meta.total} requests</p>}
      </div>
      {query.isPending ? (
        <TableSkeleton rows={6} cols={7} />
      ) : query.isError ? (
        <ErrorState message={errorMessage(query.error)} onRetry={() => query.refetch()} />
      ) : rows.length === 0 ? (
        <EmptyState
          title={
            status && !urgency
              ? `No ${STATUS_LABEL[status as keyof typeof STATUS_LABEL].toLowerCase()} requests`
              : status || urgency
                ? "No requests match these filters"
                : "No donation requests yet"
          }
          description={scope === "mine" ? "Requests you create will show up here." : "When someone posts a request it will show up here."}
          action={
            scope === "mine" && !status && !urgency ? (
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
          <RequestTable requests={rows} mode={mode} />
        </div>
      )}
      <PaginationBar meta={query.data?.meta} onPage={setPage} />
    </div>
  );
}
