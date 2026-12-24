"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, PlusCircle } from "lucide-react";
import ErrorState from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";
import { endpoints, errorMessage } from "@/lib/api";
import { ImpactRow } from "./eligibility-card";
import HelpNearby from "./help-nearby";
import ShareStory from "./share-story";
import RequestTable from "./request-table";
import { ListSkeleton } from "./skeletons";
import Welcome from "./welcome";

export default function DonorHome() {
  const recent = useQuery({ queryKey: ["requests", "mine", "recent"], queryFn: async () => (await endpoints.myRecentRequests()).data });
  const list = recent.data ?? [];

  return (
    <>
      <Welcome note="Here is what is happening with the blood requests you created." />
      <div className="mb-8">
        <ImpactRow />
      </div>
      {recent.isPending ? (
        <ListSkeleton rows={3} cols={7} framed />
      ) : recent.isError ? (
        <ErrorState message={errorMessage(recent.error)} onRetry={() => recent.refetch()} />
      ) : list.length > 0 ? (
        // the doc says to hide this section when there are no requests yet
        <section aria-labelledby="recent-title">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="recent-title" className="heading-card">
                Your recent donation requests
              </h2>
              <p className="mt-1 text-[0.9375rem] text-muted-foreground">
                The {list.length === 1 ? "newest request" : `${list.length} newest requests`} you created
              </p>
            </div>
            <Button asChild size="sm">
              <Link href="/dashboard/create-donation-request">
                <PlusCircle /> New request
              </Link>
            </Button>
          </div>
          <RequestTable requests={list} mode="owner" />
          <div className="mt-4 flex justify-end">
            <Button asChild variant="outline" size="sm">
              <Link href="/dashboard/my-donation-requests">
                View my all requests <ArrowRight />
              </Link>
            </Button>
          </div>
        </section>
      ) : (
        <div className="rounded-xl border border-dashed bg-card p-6 sm:p-8">
          <h2 className="heading-card">You have not posted a request yet</h2>
          <p className="mt-1.5 max-w-xl leading-normal text-muted-foreground">
            When someone you know needs blood, post it here and donors with that group nearby can take it.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Button asChild>
              <Link href="/dashboard/create-donation-request">
                <PlusCircle /> Create a donation request
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/donation-requests">See who needs blood</Link>
            </Button>
          </div>
        </div>
      )}
      <HelpNearby />
      <ShareStory />
    </>
  );
}
