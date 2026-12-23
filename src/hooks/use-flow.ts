"use client";

import { useQuery } from "@tanstack/react-query";
import { ApiError, endpoints } from "@/lib/api";
import { flowLines } from "@/lib/flow";
import { CANCEL_FROM, CANCEL_LINE, CANCEL_LINES, DEFAULT_VIEWER, FLOW_LINES, FLOW_VIEWERS } from "@/lib/flow-roles";

// "How a request moves": real timings under each step (each null when there is too little data, so hide it)
// and, per step, what Family, Donor and Everyone see. the timings never block the section: on an error they are just left out
export function useFlow() {
  const query = useQuery({
    queryKey: ["stats", "flow"],
    // an older api without /stats/flow means "no timings yet", not an error
    queryFn: async () => {
      try {
        return (await endpoints.flowStats()).data;
      } catch (err) {
        if (err instanceof ApiError && err.status === 404) return null;
        throw err;
      }
    },
    staleTime: 5 * 60_000,
    retry: 1,
  });
  return {
    ...query,
    timing: flowLines(query.data),
    viewers: FLOW_VIEWERS,
    defaultViewer: DEFAULT_VIEWER,
    lines: FLOW_LINES,
    cancel: { from: CANCEL_FROM, line: CANCEL_LINE, lines: CANCEL_LINES },
  };
}
