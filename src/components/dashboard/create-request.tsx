"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Ban } from "lucide-react";
import { toast } from "sonner";
import RequestForm from "@/components/forms/request-form";
import EmptyState from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { endpoints, errorMessage } from "@/lib/api";
import { useDashboardUser } from "./user-context";

export default function CreateRequest() {
  const user = useDashboardUser();
  const router = useRouter();
  const qc = useQueryClient();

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
    <Card>
      <CardContent>
        <RequestForm
          requester={user}
          submitLabel="Request"
          onSubmit={async (values) => {
            try {
              await endpoints.createRequest(values);
              qc.invalidateQueries({ queryKey: ["requests"] });
              toast.success("Donation request created");
              router.push("/dashboard/my-donation-requests");
            } catch (err) {
              toast.error(errorMessage(err));
            }
          }}
        />
      </CardContent>
    </Card>
  );
}
