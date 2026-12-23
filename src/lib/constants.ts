export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;
export type BloodGroup = (typeof BLOOD_GROUPS)[number];

export const REQUEST_STATUSES = ["pending", "inprogress", "done", "canceled"] as const;
export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export const STATUS_LABEL: Record<RequestStatus, string> = {
  pending: "Pending",
  inprogress: "In progress",
  done: "Done",
  canceled: "Canceled",
};

export const ROLES = ["donor", "volunteer", "admin"] as const;
export type Role = (typeof ROLES)[number];

export const USER_STATUSES = ["active", "blocked"] as const;
export type UserStatus = (typeof USER_STATUSES)[number];

export const PAGE_SIZE = 8;

export const URGENCIES = ["critical", "urgent", "normal"] as const;
export type Urgency = (typeof URGENCIES)[number];

export const URGENCY_LABEL: Record<Urgency, string> = {
  critical: "Critical",
  urgent: "Urgent",
  normal: "Normal",
};

// a donor can give whole blood again 90 days after the last time
export const DONATION_GAP_DAYS = 90;

// "Need blood now?" in the hero. a logged out visitor is sent to login by proxy.ts and comes back here after
export const NEED_BLOOD_HREF = "/dashboard/create-donation-request";

// the toast after a status change, same words on every page
export function statusToast(status: RequestStatus) {
  return status === "canceled" ? STATUS_LABEL.canceled : `Marked ${STATUS_LABEL[status].toLowerCase()}`;
}
