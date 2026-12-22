"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, PlusCircle } from "lucide-react";
import ErrorState from "@/components/shared/error-state";
import TableSkeleton from "@/components/shared/table-skeleton";
import { Button } from "@/components/ui/button";
import { endpoints, errorMessage } from "@/lib/api";
import RequestTable from "./request-table";
import Welcome from "./welcome";

export default function DonorHome() {
  const recent = useQuery({ queryKey: ["requests", "mine", "recent"], queryFn: async () => (await endpoints.myRecentRequests()).data });
  const list = recent.data ?? [];

  return (
    <>
      <Welcome note="Here is what is happening with the blood requests you created. Thank you for showing up for someone." />
      {recent.isPending ? (
        <TableSkeleton rows={3} cols={7} />
      ) : recent.isError ? (
        <ErrorState message={errorMessage(recent.error)} onRetry={() => recent.refetch()} />
      ) : list.length > 0 ? (
        // the doc says to hide this section when there are no requests yet
        <section className="space-y-4">
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">Your recent donation requests</h2>
              <p className="text-sm text-muted-foreground">The 3 newest requests you created</p>
            </div>
          </div>
          <RequestTable requests={list} mode="owner" />
          <div className="flex justify-center pt-2">
            <Button asChild variant="outline">
              <Link href="/dashboard/my-donation-requests">
                View my all requests <ArrowRight />
              </Link>
            </Button>
          </div>
        </section>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <Button asChild>
            <Link href="/dashboard/create-donation-request">
              <PlusCircle /> Create a donation request
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/donation-requests">See who needs blood</Link>
          </Button>
        </div>
      )}
    </>
  );
}
