"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { endpoints, errorMessage } from "@/lib/api";
import { statusToast, type RequestStatus } from "@/lib/constants";

// status changes and delete, every request list refreshes after
export function useRequestActions() {
  const qc = useQueryClient();
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["requests"] });
    qc.invalidateQueries({ queryKey: ["stats"] });
  };

  const setStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: RequestStatus }) => endpoints.setRequestStatus(id, status),
    onSuccess: (_d, v) => {
      toast.success(statusToast(v.status));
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
