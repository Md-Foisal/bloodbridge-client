import { NEED_BLOOD_HREF, URGENCY_LABEL, type Urgency } from "./constants";
import { districtName } from "./geo";
import { readFilters } from "./url-filters";

// the public requests page keeps its filters, sort and page in the address,
// so a filtered list can be shared, bookmarked and survives the back button

export const REQUEST_SORTS = [
  { value: "urgent", label: "Most urgent" },
  { value: "soonest", label: "Soonest" },
  { value: "newest", label: "Newest" },
] as const;
export type RequestSort = (typeof REQUEST_SORTS)[number]["value"];
export const DEFAULT_SORT: RequestSort = "urgent";

export interface RequestsState {
  bloodGroup: string;
  districtId: string;
  urgency: string;
  sort: RequestSort;
  page: number;
}

type Params = { get(name: string): string | null };

export function readRequestsState(params: Params): RequestsState {
  const { bloodGroup, districtId, urgency } = readFilters(params);
  const sort = params.get("sort");
  const page = Number(params.get("page"));
  return {
    bloodGroup,
    districtId,
    urgency,
    sort: REQUEST_SORTS.some((s) => s.value === sort) ? (sort as RequestSort) : DEFAULT_SORT,
    page: Number.isInteger(page) && page > 1 ? page : 1,
  };
}

// "?bloodGroup=O-&sort=soonest", defaults left out so a plain list has a plain address
export function requestsSearch(s: RequestsState) {
  const q = new URLSearchParams();
  if (s.bloodGroup) q.set("bloodGroup", s.bloodGroup);
  if (s.districtId) q.set("districtId", s.districtId);
  if (s.urgency) q.set("urgency", s.urgency);
  if (s.sort !== DEFAULT_SORT) q.set("sort", s.sort);
  if (s.page > 1) q.set("page", String(s.page));
  const qs = q.toString();
  return qs ? `?${qs}` : "";
}

// a change to any filter or the sort starts again at page 1
export function nextState(s: RequestsState, change: Partial<RequestsState>): RequestsState {
  const resets = Object.keys(change).some((k) => k !== "page");
  return { ...s, ...change, page: resets ? (change.page ?? 1) : (change.page ?? s.page) };
}

const fmt = new Intl.NumberFormat("en");

// "30 open · 4 critical · 14 urgent"
export function requestsStrip(counts?: { open: number; critical: number; urgent: number }) {
  if (!counts) return null;
  const parts = [`${fmt.format(counts.open)} open`];
  if (counts.critical) parts.push(`${fmt.format(counts.critical)} critical`);
  if (counts.urgent) parts.push(`${fmt.format(counts.urgent)} urgent`);
  return { ...counts, text: parts.join(" · ") };
}

export type FilterKey = "bloodGroup" | "districtId" | "urgency";

// the active filters as removable chips, in the order the filters sit
export function activeChips(s: RequestsState) {
  const chips: { key: FilterKey; label: string }[] = [];
  if (s.bloodGroup) chips.push({ key: "bloodGroup", label: s.bloodGroup.replace("-", "−") });
  if (s.districtId) chips.push({ key: "districtId", label: districtName(s.districtId) || s.districtId });
  if (s.urgency) chips.push({ key: "urgency", label: URGENCY_LABEL[s.urgency as Urgency] ?? s.urgency });
  return chips;
}

// with "Most urgent", critical requests get a lane of their own above the rest
export function splitLanes<T extends { urgency?: string }>(rows: T[], sort: RequestSort) {
  if (sort !== "urgent") return { critical: [] as T[], rest: rows };
  return { critical: rows.filter((r) => r.urgency === "critical"), rest: rows.filter((r) => r.urgency !== "critical") };
}

// what an empty list says, and the way out of it
export function requestsEmpty(s: RequestsState) {
  const filtered = Boolean(s.bloodGroup || s.districtId || s.urgency);
  return {
    filtered,
    title: filtered ? "No open requests match these filters" : "No one is waiting for blood right now",
    description: filtered
      ? "Clear a filter to see more, or post a request if you need blood."
      : "Every request has found a donor. If you need blood, post a request and donors nearby will see it.",
    action: { label: "Post a request", href: NEED_BLOOD_HREF },
  };
}
