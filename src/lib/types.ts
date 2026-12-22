import type { BloodGroup, RequestStatus, Role, UserStatus } from "./constants";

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
}

export interface DonationRequest {
  _id: string;
  requesterId: string;
  requesterName: string;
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
  status: RequestStatus;
  donor?: { id: string; name: string; email: string } | null;
  statusHistory?: { status: RequestStatus; at: string; by: string }[];
  createdAt: string;
  updatedAt: string;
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
}

export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface Paged<T> {
  data: T[];
  meta: PageMeta;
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
}

export interface PublicStats {
  donors: number;
  requests: number;
  done: number;
  districtsCovered: number;
}
