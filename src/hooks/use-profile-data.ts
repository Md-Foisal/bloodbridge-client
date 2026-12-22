"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { endpoints, errorMessage } from "@/lib/api";
import type { Me } from "@/lib/types";

// every donation where I am the donor, newest first
export function useMyDonations() {
  return useQuery({ queryKey: ["me", "donations"], queryFn: async () => (await endpoints.myDonations()).data });
}

// donations done, requests created, member since
export function useMyStats() {
  return useQuery({ queryKey: ["me", "stats"], queryFn: async () => (await endpoints.myStats()).data });
}

// the availability switch saves on its own, outside the Edit / Save form
export function useSetAvailable() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (available: boolean) => endpoints.updateMe({ available }),
    onMutate: async (available) => {
      await qc.cancelQueries({ queryKey: ["me"], exact: true });
      const before = qc.getQueryData<Me>(["me"]);
      if (before) qc.setQueryData<Me>(["me"], { ...before, available });
      return { before };
    },
    onError: (err, _v, ctx) => {
      if (ctx?.before) qc.setQueryData(["me"], ctx.before);
      toast.error(errorMessage(err));
    },
    onSuccess: (res, available) => {
      qc.setQueryData(["me"], res.data);
      toast.success(available ? "You show up as available to donate" : "You show up as not available right now");
    },
  });
}
