"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useRequestPins } from "@/hooks/use-map-data";
import { endpoints } from "@/lib/api";
import * as page from "@/lib/requests-page";

const LIMIT = 12;

// the public requests page: filters, sort and page live in the address (?bloodGroup&districtId&urgency&sort&page).
// needs a suspense boundary above it, like any useSearchParams
export function useRequestsPage() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const state = page.readRequestsState(params);

  const go = (change: Partial<page.RequestsState>) =>
    router.replace(`${pathname}${page.requestsSearch(page.nextState(state, change))}`, { scroll: false });

  const query = useQuery({
    queryKey: ["requests", "pending", "page", state.bloodGroup, state.districtId, state.urgency, state.sort, state.page],
    queryFn: () =>
      endpoints.pendingRequests({
        bloodGroup: state.bloodGroup,
        districtId: state.districtId,
        urgency: state.urgency,
        sort: state.sort,
        page: state.page,
        limit: LIMIT,
      }),
    placeholderData: keepPreviousData,
  });
  const rows = query.data?.data ?? [];
  // the open districts for the small map, from the same open-now list as the home map
  const pins = useRequestPins();

  return {
    query,
    rows,
    meta: query.data?.meta,
    filters: { bloodGroup: state.bloodGroup, districtId: state.districtId, urgency: state.urgency },
    setFilter: (key: page.FilterKey, value: string) => go({ [key]: value }),
    clear: () => go({ bloodGroup: "", districtId: "", urgency: "" }),
    sort: state.sort,
    setSort: (sort: page.RequestSort) => go({ sort }),
    sorts: page.REQUEST_SORTS,
    page: state.page,
    setPage: (p: number) => go({ page: p }),
    // "30 open · 4 critical · 14 urgent", null until loaded
    strip: page.requestsStrip(query.data?.meta.counts),
    chips: page.activeChips(state).map((c) => ({ ...c, remove: () => go({ [c.key]: "" }) })),
    lanes: page.splitLanes(rows, state.sort),
    openDistricts: Object.keys(pins.byDistrict),
    empty: page.requestsEmpty(state),
  };
}
