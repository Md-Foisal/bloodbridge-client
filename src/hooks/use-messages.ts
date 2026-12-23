"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ApiError, endpoints, errorMessage } from "@/lib/api";
import { PAGE_SIZE } from "@/lib/constants";
import type { ContactMessage, MessageFilter, MessageStatus } from "@/lib/messages";
import type { Paged } from "@/lib/types";

type Page = Paged<ContactMessage> & { meta: { newCount?: number } };

// the admin inbox: one page of messages for the filter, kept fresh like the rest of the dashboard
export function useMessages(filter: MessageFilter, page: number) {
  return useQuery({
    queryKey: ["messages", "list", filter, page],
    queryFn: () => endpoints.messages({ status: filter, page, limit: PAGE_SIZE }),
    placeholderData: keepPreviousData,
    refetchInterval: 60_000,
    refetchIntervalInBackground: false,
  });
}

// the sidebar badge, admins only
export function useNewMessageCount(enabled: boolean) {
  return useQuery({
    queryKey: ["messages", "count"],
    // an api from before the inbox has no count yet: no badge rather than an error
    queryFn: async () => {
      try {
        return (await endpoints.newMessageCount()).data.new;
      } catch (err) {
        if (err instanceof ApiError && err.status === 404) return 0;
        throw err;
      }
    },
    enabled,
    refetchInterval: 60_000,
    refetchIntervalInBackground: false,
    retry: 1,
  });
}

// mark handled / new: the row flips at once, and goes back if the server says no
export function useSetMessageStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: MessageStatus }) => endpoints.setMessageStatus(id, status),
    onMutate: async ({ id, status }) => {
      await qc.cancelQueries({ queryKey: ["messages"] });
      const lists = qc.getQueriesData<Page>({ queryKey: ["messages", "list"] });
      const count = qc.getQueryData<number>(["messages", "count"]);
      for (const [key, data] of lists) {
        if (!data) continue;
        qc.setQueryData<Page>(key, { ...data, data: data.data.map((m) => (m._id === id ? { ...m, status } : m)) });
      }
      if (typeof count === "number") qc.setQueryData(["messages", "count"], Math.max(0, count + (status === "handled" ? -1 : 1)));
      return { lists, count };
    },
    onError: (err, _v, ctx) => {
      ctx?.lists.forEach(([key, data]) => qc.setQueryData(key, data));
      if (ctx && typeof ctx.count === "number") qc.setQueryData(["messages", "count"], ctx.count);
      toast.error(errorMessage(err));
    },
    onSuccess: (_d, { status }) => toast.success(status === "handled" ? "Marked as handled" : "Marked as new"),
    // a filtered list (New / Handled) drops or gains the row only after the server agrees
    onSettled: () => qc.invalidateQueries({ queryKey: ["messages"] }),
  });
}
