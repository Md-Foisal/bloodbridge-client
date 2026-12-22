"use client";

import Link from "next/link";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { PlusCircle } from "lucide-react";
import EmptyState from "@/components/shared/empty-state";
import ErrorState from "@/components/shared/error-state";
import PaginationBar from "@/components/shared/pagination-bar";
import TableSkeleton from "@/components/shared/table-skeleton";
import { Button } from "@/components/ui/button";
import { endpoints, errorMessage } from "@/lib/api";
import { PAGE_SIZE, REQUEST_STATUSES, STATUS_LABEL } from "@/lib/constants";
import RequestTable, { type TableMode } from "./request-table";
import StatusFilter from "./status-filter";

const statusOptions = REQUEST_STATUSES.map((s) => ({ value: s, label: STATUS_LABEL[s] }));

// "mine" for my donation requests, "all" for the admin / volunteer page
export default function RequestList({ scope, mode }: { scope: "mine" | "all"; mode: TableMode }) {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const query = useQuery({
    queryKey: ["requests", scope, status, page],
    queryFn: () =>
      scope === "mine"
        ? endpoints.myRequests({ status, page, limit: PAGE_SIZE })
        : endpoints.allRequests({ status, page, limit: PAGE_SIZE }),
    placeholderData: keepPreviousData,
  });

  const rows = query.data?.data ?? [];

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <StatusFilter
          value={status}
          options={statusOptions}
          onChange={(v) => {
            setStatus(v);
            setPage(1);
          }}
        />
        {query.data && <p className="text-sm text-muted-foreground">{query.data.meta.total} requests</p>}
      </div>
      {query.isPending ? (
        <TableSkeleton rows={6} cols={7} />
      ) : query.isError ? (
        <ErrorState message={errorMessage(query.error)} onRetry={() => query.refetch()} />
      ) : rows.length === 0 ? (
        <EmptyState
          title={status ? `No ${STATUS_LABEL[status as keyof typeof STATUS_LABEL].toLowerCase()} requests` : "No donation requests yet"}
          description={scope === "mine" ? "Requests you create will show up here." : "When someone posts a request it will show up here."}
          action={
            scope === "mine" && !status ? (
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
