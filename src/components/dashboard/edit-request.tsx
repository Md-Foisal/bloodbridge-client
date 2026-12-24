"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import RequestForm from "@/components/forms/request-form";
import EmptyState from "@/components/shared/empty-state";
import ErrorState from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError, endpoints, errorMessage } from "@/lib/api";
import { canEditRequest } from "@/lib/row-cards";
import { useDashboardUser } from "./user-context";

export default function EditRequest({ id }: { id: string }) {
  const user = useDashboardUser();
  const router = useRouter();
  const qc = useQueryClient();
  const query = useQuery({ queryKey: ["requests", "one", id], queryFn: async () => (await endpoints.request(id)).data });

  if (query.isPending) return <Skeleton className="h-[40rem] rounded-xl" />;
  if (query.isError) {
    if (query.error instanceof ApiError && query.error.status === 404) {
      return <EmptyState title="Request not found" description="It may have been deleted." />;
    }
    return <ErrorState message={errorMessage(query.error)} onRetry={() => query.refetch()} />;
  }

  const r = query.data;
  // only the requester or an admin can edit
  if (r.requesterId !== user.id && user.role !== "admin") {
    return (
      <EmptyState
        title="You can't edit this request"
        description="Only the person who created it or an admin can make changes."
        action={
          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard">Back to overview</Link>
          </Button>
        }
      />
    );
  }

  // an admin editing someone else's request goes back to the list they came from
  const back = r.requesterId === user.id ? "/dashboard/my-donation-requests" : "/dashboard/all-blood-donation-request";

  // done and canceled requests are closed: the donor's history depends on them
  if (!canEditRequest(r)) {
    return (
      <EmptyState
        title={r.status === "done" ? "This request is finished" : "This request was canceled"}
        description="Closed requests can't be changed. You can still open it to see the details."
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <Button asChild variant="outline" size="sm">
              <Link href={`/donation-requests/${r._id}`}>See the request</Link>
            </Button>
            <Button asChild variant="ghost" size="sm">
              <Link href={back}>Back to the list</Link>
            </Button>
          </div>
        }
      />
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border bg-card">
        <RequestForm
          requester={{ name: r.requesterName, email: r.requesterEmail }}
          initial={r}
          submitLabel="Update donation request"
          onSubmit={async (values) => {
            await endpoints.updateRequest(id, values);
            qc.invalidateQueries({ queryKey: ["requests"] });
            toast.success("Donation request updated");
            router.push(back);
          }}
        />
    </div>
  );
}
