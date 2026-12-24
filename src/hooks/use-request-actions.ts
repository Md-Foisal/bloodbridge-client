"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { endpoints, errorMessage } from "@/lib/api";
import { statusToast, type RequestStatus } from "@/lib/constants";

// status changes and delete, every request list refreshes after
export function useRequestActions() {
  const qc = useQueryClient();
  const router = useRouter();
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["requests"] });
    qc.invalidateQueries({ queryKey: ["stats"] });
  };

  const setStatus = useMutation({
    // thanks: the requester closed their own request, so offer them a word for the donor
    mutationFn: ({ id, status }: { id: string; status: RequestStatus; thanks?: boolean }) => endpoints.setRequestStatus(id, status),
    onSuccess: (_d, v) => {
      toast.success(
        statusToast(v.status),
        v.thanks && v.status === "done" ? { action: { label: "Say thank you", onClick: () => router.push(`/donation-requests/${v.id}#thanks`) } } : undefined,
      );
      refresh();
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  const remove = useMutation({
    mutationFn: (id: string) => endpoints.deleteRequest(id),
    onSuccess: () => {
      toast.success("Donation request deleted");
      refresh();
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  return { setStatus, remove };
}
