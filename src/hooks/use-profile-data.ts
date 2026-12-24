"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { endpoints, errorMessage } from "@/lib/api";
import type { Me, MyDonation } from "@/lib/types";

// every donation where I am the donor, newest first
export function useMyDonations(initial?: MyDonation[] | null) {
  return useQuery({ queryKey: ["me", "donations"], queryFn: async () => (await endpoints.myDonations()).data, initialData: initial ?? undefined });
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

// "Email me about nearby requests", saved at once like the availability switch
export function useSetEmailNearby() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (emailNearby: boolean) => endpoints.updateMe({ emailNearby }),
    onMutate: async (emailNearby) => {
      await qc.cancelQueries({ queryKey: ["me"], exact: true });
      const before = qc.getQueryData<Me>(["me"]);
      if (before) qc.setQueryData<Me>(["me"], { ...before, emailNearby });
      return { before };
    },
    onError: (err, _v, ctx) => {
      if (ctx?.before) qc.setQueryData(["me"], ctx.before);
      toast.error(errorMessage(err));
    },
    onSuccess: (res, emailNearby) => {
      qc.setQueryData(["me"], res.data);
      toast.success(emailNearby ? "We'll email you when someone near you needs your group" : "No more emails about nearby requests");
    },
  });
}
