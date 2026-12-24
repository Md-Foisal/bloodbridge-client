"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Ban } from "lucide-react";
import { toast } from "sonner";
import RequestForm from "@/components/forms/request-form";
import EmptyState from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { endpoints } from "@/lib/api";
import { postAgainPrefill } from "@/lib/post-again";
import { useDashboardUser } from "./user-context";

export default function CreateRequest({ from }: { from?: string }) {
  const user = useDashboardUser();
  const router = useRouter();
  const qc = useQueryClient();
  // "Post again": start from one of the user's earlier requests
  const source = useQuery({
    queryKey: ["requests", "detail", from],
    queryFn: async () => (await endpoints.request(from!)).data,
    enabled: Boolean(from),
    retry: false,
  });
  const prefill = source.data ? postAgainPrefill(source.data) : undefined;

  // blocked users can't create a request, the api says no too
  if (user.status === "blocked") {
    return (
      <EmptyState
        icon={<Ban className="size-5" />}
        title="Your account is blocked"
        description="Blocked accounts can't create donation requests. Please contact an admin to get it unblocked."
        action={
          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard">Back to overview</Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      {from && source.isPending ? (
        <div className="space-y-4 p-6" aria-busy>
          <Skeleton className="h-5 w-64" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      ) : (
        <>
          {prefill && (
            <p role="status" className="border-b bg-muted/40 px-5 py-3 text-[0.9375rem] sm:px-6">
              Details copied from the request for {prefill.recipientName}. Pick a new date and time.
            </p>
          )}
          <RequestForm
            key={prefill?._id ?? "new"}
            prefill={prefill}
            requester={user}
            submitLabel="Request"
            onSubmit={async (values) => {
              await endpoints.createRequest(values);
              qc.invalidateQueries({ queryKey: ["requests"] });
              toast.success("Donation request created");
              router.push("/dashboard/my-donation-requests");
            }}
          />
        </>
      )}
    </div>
  );
}
