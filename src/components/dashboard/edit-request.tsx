"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import RequestForm from "@/components/forms/request-form";
import EmptyState from "@/components/shared/empty-state";
import ErrorState from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError, endpoints, errorMessage } from "@/lib/api";
import { useDashboardUser } from "./user-context";

export default function EditRequest({ id }: { id: string }) {
  const user = useDashboardUser();
  const router = useRouter();
  const qc = useQueryClient();
  const query = useQuery({ queryKey: ["requests", "one", id], queryFn: async () => (await endpoints.request(id)).data });

  if (query.isPending) return <Skeleton className="h-[560px] rounded-xl" />;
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

  return (
    <Card>
      <CardContent>
        <RequestForm
          requester={{ name: r.requesterName, email: r.requesterEmail }}
          initial={r}
          submitLabel="Update donation request"
          onSubmit={async (values) => {
            try {
              await endpoints.updateRequest(id, values);
              qc.invalidateQueries({ queryKey: ["requests"] });
              toast.success("Donation request updated");
              router.back();
            } catch (err) {
              toast.error(errorMessage(err));
            }
          }}
        />
      </CardContent>
    </Card>
  );
}
