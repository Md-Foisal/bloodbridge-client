"use client";

// STAND-IN for useRequestsPage() from "@/hooks/use-requests-page", with the same names and shapes.
// when that hook is on main, change the one import in pending-requests.tsx and delete this file
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import { NEED_BLOOD_HREF, URGENCY_LABEL, type Urgency } from "@/lib/constants";
import { districtName } from "@/lib/geo";
import type { DonationRequest, PageMeta } from "@/lib/types";
import { readFilters } from "@/lib/url-filters";

const SORTS = [
  { value: "urgent", label: "Most urgent" },
  { value: "soonest", label: "Soonest" },
  { value: "newest", label: "Newest" },
] as const;
export type RequestsSort = (typeof SORTS)[number]["value"];
export type RequestsFilterKey = "bloodGroup" | "districtId" | "urgency";

interface Counts {
  open: number;
  critical: number;
  urgent: number;
}
interface Page {
  data: DonationRequest[];
  meta: PageMeta & { counts?: Counts };
}
type Query = {
  page: number;
  limit: number;
  bloodGroup?: string;
  districtId?: string;
  urgency?: string;
  sort?: RequestsSort;
};
const fetchPending = (query: Query) => api<Page>("/requests/pending", { query });

export function useRequestsPage() {
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const filters = (({ bloodGroup, districtId, urgency }) => ({
    bloodGroup,
    districtId,
    urgency,
  }))(readFilters(params));
  const rawSort = params.get("sort");
  const sort: RequestsSort = SORTS.find((s) => s.value === rawSort)?.value ?? "urgent";
  const rawPage = Number.parseInt(params.get("page") ?? "", 10);
  const page = rawPage > 0 ? rawPage : 1;

  // the default order and the first page are left out of the link
  function go(next: { bloodGroup: string; districtId: string; urgency: string; sort: RequestsSort; page: number }) {
    const q = new URLSearchParams();
    if (next.bloodGroup) q.set("bloodGroup", next.bloodGroup);
    if (next.districtId) q.set("districtId", next.districtId);
    if (next.urgency) q.set("urgency", next.urgency);
    if (next.sort !== "urgent") q.set("sort", next.sort);
    if (next.page > 1) q.set("page", String(next.page));
    const qs = q.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }
  const setFilter = (key: RequestsFilterKey, value: string) => go({ ...filters, sort, page: 1, [key]: value });
  const clear = () => go({ bloodGroup: "", districtId: "", urgency: "", sort, page: 1 });
  const setSort = (value: RequestsSort) => go({ ...filters, sort: value, page: 1 });
  const setPage = (value: number) => go({ ...filters, sort, page: value });

  const query = useQuery({
    queryKey: ["requests", "pending", "list", filters.bloodGroup, filters.districtId, filters.urgency, sort, page],
    queryFn: () => fetchPending({ ...filters, sort, page, limit: 12 }),
    placeholderData: keepPreviousData,
  });
  // every open request, no filters: the numbers of the strip and the districts of the small map
  const all = useQuery({
    queryKey: ["requests", "pending", "summary"],
    queryFn: () => fetchPending({ page: 1, limit: 50 }),
    staleTime: 30_000,
    refetchInterval: 60_000,
    refetchIntervalInBackground: false,
  });

  const rows = query.data?.data ?? [];
  const counts = all.data?.meta.counts;
  const strip = counts
    ? {
        ...counts,
        text: `${counts.open} open · ${counts.critical} critical · ${counts.urgent} urgent`,
      }
    : undefined;
  const openDistricts = all.data ? [...new Set(all.data.data.map((r) => r.recipientDistrictId))] : undefined;

  const chips: { key: RequestsFilterKey; label: string; remove: () => void }[] = [];
  if (filters.bloodGroup)
    chips.push({
      key: "bloodGroup",
      label: filters.bloodGroup.replace("-", "−"),
      remove: () => setFilter("bloodGroup", ""),
    });
  if (filters.districtId)
    chips.push({
      key: "districtId",
      label: districtName(filters.districtId),
      remove: () => setFilter("districtId", ""),
    });
  if (filters.urgency)
    chips.push({
      key: "urgency",
      label: URGENCY_LABEL[filters.urgency as Urgency],
      remove: () => setFilter("urgency", ""),
    });

  const split = sort === "urgent" && !filters.urgency;
  const critical = split ? rows.filter((r) => r.urgency === "critical") : [];
  const lanes = {
    critical,
    rest: split ? rows.filter((r) => r.urgency !== "critical") : rows,
  };

  const empty = {
    title: chips.length ? "No open request matches these filters" : "No open requests right now",
    description: chips.length
      ? "Nobody who fits these filters is waiting at the moment. If you need blood yourself, post a request and matching donors will see it here."
      : "Every request has found a donor. If you need blood, post a request and matching donors will see it here.",
    action: { label: "Post a request", href: NEED_BLOOD_HREF },
  };

  return {
    filters,
    setFilter,
    clear,
    sort,
    setSort,
    sorts: SORTS,
    page,
    setPage,
    query,
    rows,
    meta: query.data?.meta,
    strip,
    chips,
    lanes,
    openDistricts,
    empty,
  };
}

export type RequestsPage = ReturnType<typeof useRequestsPage>;
