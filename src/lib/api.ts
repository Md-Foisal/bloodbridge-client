import type { StatsBand } from "./band";
import type { FlowStats } from "./flow";
import type { ContactMessage, MessageStatus, MessageTopic } from "./messages";
import type { AdminStory, MyStory, MyStoryState, StoryRole, StoryStatus } from "./stories";
import type {
  ActivityEvent,
  VolunteerOverview,
  AppNotification,
  DistrictCoverage,
  DashboardStats,
  DonationRequest,
  Funding,
  GroupNeedRow,
  Me,
  MyDonation,
  Paged,
  PublicDonor,
  ForMeMeta,
  ForMeRequest,
  ReportReason,
  WithdrawReason,
  PublicStats,
  RequestInput,
  RequestStatusCounts,
  UserListCounts,
} from "./types";
import type { BloodGroup, RequestStatus, Role, UserStatus } from "./constants";

export const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");

let cachedToken: { value: string; expiresAt: number } | null = null;

let pendingToken: Promise<string | null> | null = null;

// asks better auth for a short lived jwt, the express api checks it.
// queries that start together share one request, so a page load asks only once
export function getToken(): Promise<string | null> {
  if (cachedToken && cachedToken.expiresAt > Date.now()) return Promise.resolve(cachedToken.value);
  pendingToken ??= fetchToken().finally(() => {
    pendingToken = null;
  });
  return pendingToken;
}

async function fetchToken() {
  const res = await fetch("/api/auth/token", { credentials: "include" }).catch(() => null);
  if (!res?.ok) return null;
  const data = (await res.json().catch(() => ({}))) as { token?: string };
  if (!data.token) return null;
  // token lives 1h, ask again a bit before that
  cachedToken = { value: data.token, expiresAt: Date.now() + 50 * 60 * 1000 };
  return data.token;
}

export function clearToken() {
  cachedToken = null;
  pendingToken = null;
}

export type FieldIssue = { path: string; message: string };

export class ApiError extends Error {
  status: number;
  code?: string;
  errors?: FieldIssue[];
  constructor(message: string, status: number, code?: string, errors?: FieldIssue[]) {
    super(message);
    this.status = status;
    this.code = code;
    this.errors = errors;
  }
}

// server validation errors keyed by field name, for showing under the inputs
export function fieldErrors(err: unknown): Record<string, string> {
  if (!(err instanceof ApiError) || !err.errors) return {};
  return Object.fromEntries(err.errors.map((e) => [e.path.split(".")[0], e.message]));
}

type Query = Record<string, string | number | boolean | undefined | null>;

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  auth?: boolean;
  query?: Query;
}

function withQuery(path: string, query?: Query) {
  if (!query) return path;
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) {
    if (v !== undefined && v !== null && v !== "" && v !== false && v !== "all") params.set(k, String(v));
  }
  const qs = params.toString();
  return qs ? `${path}?${qs}` : path;
}

export async function api<T>(path: string, { method = "GET", body, auth = false, query }: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";

  if (auth) {
    const token = await getToken();
    if (!token) throw new ApiError("Please log in first", 401);
    headers.Authorization = `Bearer ${token}`;
  }

  let res: Response;
  try {
    res = await fetch(`${API_URL}/api${withQuery(path, query)}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
  } catch {
    throw new ApiError("Can't reach the server right now, try again in a bit", 0);
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401) clearToken();
    const d = data as { message?: string; code?: string; errors?: FieldIssue[] };
    throw new ApiError(d.message || "Something went wrong", res.status, d.code, d.errors);
  }
  return data as T;
}

export function errorMessage(err: unknown) {
  if (err instanceof Error) return err.message;
  return "Something went wrong";
}

type One<T> = { data: T };

// every call the pages make, in one place
export const endpoints = {
  // public
  pendingRequests: (q: {
    page?: number;
    limit?: number;
    bloodGroup?: string;
    districtId?: string;
    urgency?: string;
    current?: boolean;
    sort?: "urgent" | "soonest" | "newest";
  }) =>
    api<Paged<DonationRequest>>("/requests/pending", { query: q }),
  searchDonors: (q: { bloodGroup?: string; districtId?: string; upazilaId?: string; includeCompatible?: boolean; page?: number; limit?: number }) =>
    api<Paged<PublicDonor>>("/donors/search", { query: { ...q, includeCompatible: q.includeCompatible ? "true" : undefined } }),
  bloodNeed: () => api<{ data: GroupNeedRow[] }>("/stats/need"),
  activity: (limit = 6) => api<{ data: ActivityEvent[] }>("/stats/activity", { query: { limit } }),
  coverage: (bloodGroup?: string) =>
    api<{ data: DistrictCoverage[] }>("/stats/coverage", { query: { bloodGroup: bloodGroup || undefined } }),
  donorFaces: (limit = 5) => api<{ data: string[] }>("/stats/faces", { query: { limit } }),
  // range goes in the path itself: the query helper drops "all", which is a real range here
  flowStats: () => api<{ data: FlowStats }>("/stats/flow"),
  statsBand: (range = "6m") => api<{ data: StatsBand }>(`/stats/band?range=${encodeURIComponent(range)}`),
  publicStats: () => api<{ data: PublicStats }>("/stats/public"),
  contact: (body: { name: string; email: string; message: string; topic?: MessageTopic }) => api("/contact", { method: "POST", body }),

  // logged in
  me: () => api<One<Me>>("/users/me", { auth: true }),
  updateMe: (body: Partial<Pick<Me, "name" | "image" | "bloodGroup" | "districtId" | "upazilaId" | "lastDonatedAt" | "available" | "coverImage" | "emailNearby" | "phone">>) =>
    api<One<Me>>("/users/me", { method: "PATCH", body, auth: true }),

  myDonations: () => api<{ data: MyDonation[] }>("/users/me/donations", { auth: true }),

  createRequest: (body: RequestInput) => api<One<DonationRequest>>("/requests", { method: "POST", body, auth: true }),
  myRequests: (q: { status?: string; urgency?: string; page?: number; limit?: number }) =>
    api<Paged<DonationRequest> & { meta: { counts?: RequestStatusCounts } }>("/requests/mine", { query: q, auth: true }),
  myRecentRequests: () => api<{ data: DonationRequest[] }>("/requests/mine/recent", { auth: true }),
  request: (id: string) => api<One<DonationRequest>>(`/requests/${id}`, { auth: true }),
  updateRequest: (id: string, body: Partial<RequestInput>) =>
    api<One<DonationRequest>>(`/requests/${id}`, { method: "PATCH", body, auth: true }),
  deleteRequest: (id: string) => api(`/requests/${id}`, { method: "DELETE", auth: true }),
  // note: the requester's thank-you when they mark it done
  setRequestStatus: (id: string, status: RequestStatus, note?: string) =>
    api<One<DonationRequest>>(`/requests/${id}/status`, { method: "PATCH", body: { status, note: note || undefined }, auth: true }),
  // up to 3 open requests this donor can give to, nearest first
  requestsForMe: () => api<{ data: ForMeRequest[]; meta?: ForMeMeta }>("/requests/for-me", { auth: true }),
  reportRequest: (id: string, reason: ReportReason, note?: string) =>
    api(`/requests/${id}/report`, { method: "POST", body: { reason, note: note || undefined }, auth: true }),
  donate: (id: string) => api<One<DonationRequest>>(`/requests/${id}/donate`, { method: "POST", auth: true }),
  withdraw: (id: string, reason: WithdrawReason) =>
    api<One<DonationRequest>>(`/requests/${id}/withdraw`, { method: "POST", body: { reason }, auth: true }),
  // the requester confirms a donation that a volunteer or admin closed
  confirmDonation: (id: string, note?: string) =>
    api<One<DonationRequest>>(`/requests/${id}/confirm`, { method: "POST", body: { note: note || undefined }, auth: true }),

  fundings: (q: { page?: number; limit?: number }) =>
    api<Paged<Funding> & { meta: { totalAmount?: number; monthAmount?: number } }>("/fundings", { query: q, auth: true }),
  checkout: (amount: number) => api<{ url: string; tranId: string }>("/fundings/checkout", { method: "POST", body: { amount }, auth: true }),

  notifications: (limit = 20) =>
    api<{ data: AppNotification[]; meta: { unread: number } }>("/notifications", { query: { limit }, auth: true }),
  readNotification: (id: string) =>
    api<{ data: AppNotification; meta: { unread: number } }>(`/notifications/${id}/read`, { method: "PATCH", auth: true }),
  readAllNotifications: () =>
    api<{ data: { updated: number }; meta: { unread: number } }>("/notifications/read-all", { method: "PATCH", auth: true }),

  // admin + volunteer
  allRequests: (q: { status?: string; urgency?: string; page?: number; limit?: number; search?: string }) =>
    api<Paged<DonationRequest> & { meta: { counts?: RequestStatusCounts } }>("/requests", { query: q, auth: true }),
  volunteerStats: () => api<One<VolunteerOverview>>("/stats/volunteer", { auth: true }),
  dashboardStats: () => api<One<DashboardStats> | DashboardStats>("/stats/dashboard", { auth: true }),

  // admin
  // stories: the signed-in person's own, and the admin's review list
  myStory: () => api<One<MyStoryState>>("/stories/me", { auth: true }),
  saveStory: (body: { role: StoryRole; quote: string; requestId?: string | null }) =>
    api<One<MyStory>>("/stories", { method: "POST", body: { ...body, requestId: body.requestId || undefined }, auth: true }),
  adminStories: (q: { status?: StoryStatus; page?: number; limit?: number }) =>
    api<Paged<AdminStory> & { meta: { counts?: Partial<Record<StoryStatus, number>> } }>("/stories/admin", { query: q, auth: true }),
  setStoryStatus: (id: string, status: StoryStatus) => api<One<AdminStory>>(`/stories/${id}`, { method: "PATCH", body: { status }, auth: true }),
  deleteStory: (id: string) => api(`/stories/${id}`, { method: "DELETE", auth: true }),
  users: (q: { status?: string; role?: string; search?: string; page?: number; limit?: number }) =>
    api<Paged<Me> & { meta: { counts?: UserListCounts } }>("/admin/users", { query: q, auth: true }),
  setUserStatus: (id: string, status: UserStatus) =>
    api<One<Me>>(`/admin/users/${id}/status`, { method: "PATCH", body: { status }, auth: true }),
  setUserRole: (id: string, role: Role) =>
    api<One<Me>>(`/admin/users/${id}/role`, { method: "PATCH", body: { role }, auth: true }),
  messages: (q: { status?: string; page?: number; limit?: number }) =>
    api<Paged<ContactMessage> & { meta: { newCount?: number } }>("/contact", { query: q, auth: true }),
  setMessageStatus: (id: string, status: MessageStatus) =>
    api<One<ContactMessage>>(`/contact/${id}`, { method: "PATCH", body: { status }, auth: true }),
  newMessageCount: () => api<{ data: { new: number } }>("/contact/count", { auth: true }),
};

export type { BloodGroup };
