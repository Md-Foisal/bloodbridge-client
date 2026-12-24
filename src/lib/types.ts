import type { BloodGroup, RequestStatus, Role, Urgency, UserStatus } from "./constants";

export interface Me {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: Role;
  status: UserStatus;
  bloodGroup: BloodGroup | null;
  districtId: string | null;
  district: string | null;
  upazilaId: string | null;
  upazila: string | null;
  createdAt: string | null;
  lastDonatedAt?: string | null;
  nextEligibleAt?: string | null;
  eligible?: boolean;
  donationsCount?: number;
  available?: boolean;
  requestsCreated?: number;
  memberSince?: string | null;
  coverImage?: string | null;
  // emails about new requests nearby; missing means on
  emailNearby?: boolean;
  // shown only to the people matched on a request
  phone?: string | null;
  profileComplete?: boolean;
}

export interface DonationRequest {
  _id: string;
  requesterId: string;
  requesterName: string;
  // the requester's photo, when the api sends it
  requesterImage?: string | null;
  requesterEmail: string;
  recipientName: string;
  recipientDistrictId: string;
  recipientDistrict: string;
  recipientUpazilaId: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddress: string;
  bloodGroup: BloodGroup;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
  urgency?: Urgency;
  status: RequestStatus;
  // pending and the donation day has gone by (set by the api)
  datePassed?: boolean;
  donor?: { id: string; name: string; email: string } | null;
  // how many donors (bags) the patient needs, and who has confirmed so far
  unitsNeeded?: number;
  confirmedCount?: number;
  donors?: RequestDonor[];
  withdrawals?: { donorId: string; name: string; reason: WithdrawReason; at: string }[];
  // the requester said the donation happened, with an optional thank-you
  confirmedByRequester?: boolean;
  confirmedAt?: string | null;
  thankYouNote?: string | null;
  // for a visitor who could still donate: rest or blood group concerns, shown before they confirm
  warnings?: DonateWarning[];
  // only for the request's own donors
  requesterPhone?: string | null;
  // removed from the lists; only its donors can still open it
  deleted?: boolean;
  statusHistory?: { status: RequestStatus; at: string; by: string }[];
  // when each step of the request happened; older requests may not have them
  doneAt?: string | null;
  thankedAt?: string | null;
  canceledAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface RequestDonor {
  id: string;
  name: string;
  email: string;
  at: string;
  // only the requester gets it
  phone?: string | null;
}

// why "Requests you can help" is empty for this donor
export type ForMeReason = "unavailable" | "not_eligible" | "no_blood_group";
export interface ForMeMeta {
  reason?: ForMeReason | null;
  nextEligibleDate?: string | null;
}
// one row of "Requests you can help": only what the list shows
export interface ForMeRequest {
  id: string;
  bloodGroup: string;
  unitsNeeded: number;
  confirmedCount: number;
  bagsStillNeeded?: number;
  hospitalName: string;
  recipientDistrict: string;
  recipientUpazila?: string;
  donationDate: string;
  donationTime: string;
  urgency?: string;
  status: RequestStatus;
  near?: "district" | "division" | "other";
}
export type ReportReason = "money" | "fake" | "filled" | "other";
export type WithdrawReason = "not_well" | "cant_travel" | "schedule" | "other";

export interface DonateWarning {
  code: "NOT_ELIGIBLE" | "NOT_COMPATIBLE";
  message: string;
}

export type RequestInput = Pick<
  DonationRequest,
  | "recipientName"
  | "recipientDistrictId"
  | "recipientUpazilaId"
  | "hospitalName"
  | "fullAddress"
  | "bloodGroup"
  | "donationDate"
  | "donationTime"
  | "requestMessage"
  | "urgency"
  | "unitsNeeded"
> & { recipientDistrict?: string; recipientUpazila?: string };

export interface Funding {
  _id: string;
  userId: string;
  name: string;
  email: string;
  amount: number;
  currency: "BDT";
  tranId: string;
  status: "pending" | "paid" | "failed" | "cancelled";
  createdAt: string;
  paidAt?: string;
}

export interface PublicDonor {
  id: string;
  name: string;
  image: string | null;
  bloodGroup: BloodGroup;
  district: string;
  upazila: string;
  eligible?: boolean;
  nextEligibleAt?: string | null;
  available?: boolean;
  // exact group, or one that can give to it (with "include compatible groups")
  match?: "exact" | "compatible";
}

export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface Paged<T> {
  data: T[];
  // counts: open requests now, on /requests/pending only (ignores the urgency filter and the page)
  meta: PageMeta & { counts?: { open: number; critical: number; urgent: number } };
}

// meta.counts on the dashboard lists: totals for the header chips, ignoring the status filter and the page
export type RequestStatusCounts = Record<RequestStatus, number>;
export interface UserListCounts {
  active: number;
  blocked: number;
  donor: number;
  volunteer: number;
  admin: number;
}

export interface DashboardStats {
  totalDonors: number;
  totalFunding: number;
  totalRequests: number;
  byStatus: { status: RequestStatus; count: number }[];
  daily: { date: string; count: number }[];
  weekly: { week: string; count: number }[];
  monthly: { month: string; count: number }[];
  bloodGroups: { bloodGroup: BloodGroup; count: number }[];
  // busiest of the last 14 days and the average per day
  peakDay?: { date: string; count: number };
  averagePerDay?: number;
}

// GET /stats/volunteer: what a volunteer can act on today
export interface VolunteerOverview {
  // open now and critical, or due today or tomorrow; critical first, then soonest (up to 5)
  needsToday: { total: number; requests: DonationRequest[] };
  // requests this volunteer moved to in progress, done or canceled (newest first, up to 5)
  handled: { total: number; done: number; thisMonth: number; recent: DonationRequest[] };
  // every open request, soonest first (up to 6)
  queue: { total: number; requests: DonationRequest[] };
}

export interface PublicStats {
  donors: number;
  requests: number;
  done: number;
  districtsCovered: number;
}

export type NotificationType =
  | "donation_offer"
  | "request_done"
  | "request_canceled"
  | "role_changed"
  | "account_blocked"
  | "account_unblocked"
  | "donor_withdrew"
  | "donor_released"
  | "request_changed"
  | "thank_you";

export interface AppNotification {
  _id: string;
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  link: string;
  read: boolean;
  createdAt: string;
}

// one row of GET /users/me/donations: a request where I am the donor
export interface MyDonation {
  requestId: string;
  donationDate: string;
  donationTime: string;
  hospitalName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  recipientFirstName: string;
  bloodGroup: BloodGroup;
  urgency: Urgency;
  status: "inprogress" | "done";
  acceptedAt: string | null;
  completedAt: string | null;
  requestCreatedAt: string;
  confirmedByRequester?: boolean;
  thankYouNote?: string | null;
  unitsNeeded?: number;
  // the request was deleted or moved out of done by staff; the donation still counts
  archived?: boolean;
}

export type NeedLevel = "critical" | "high" | "normal";

// GET /stats/need: one row per blood group, from open pending requests
export interface GroupNeedRow {
  bloodGroup: BloodGroup;
  openCount: number;
  criticalCount: number;
  urgentCount: number;
  // critical 3, urgent 2, normal 1
  score: number;
  level: NeedLevel;
  // donors ready to give today (same count as the band) and the open count 24 hours ago
  readyCount?: number;
  openAgo?: number;
}

export type ActivityType = "request_posted" | "donation_done" | "donor_joined";

// GET /stats/activity: recent events with no names in them
export interface ActivityEvent {
  type: ActivityType;
  bloodGroup: BloodGroup | null;
  district: string | null;
  at: string;
}

// GET /stats/coverage: active donors per district, optionally of one blood group
export interface DistrictCoverage {
  districtId: string;
  donors: number;
}
