import { formatDate, formatTime } from "./format";
import type { DonationRequest, Me } from "./types";

// what each dashboard table row shows as a card on a phone, and the actions in its "⋯" menu.
// the table keeps its own handlers and runs them by key

export type RequestMode = "owner" | "admin" | "volunteer";
export type RequestActionKey = "done" | "cancel" | "status" | "edit" | "delete" | "view";
export interface RowAction<K extends string> {
  key: K;
  label: string;
  href?: string;
  destructive?: boolean;
}

export function requestRowCard(r: DonationRequest, mode: RequestMode) {
  const open = r.status === "pending" || r.status === "inprogress";
  const actions: RowAction<RequestActionKey>[] = [];
  // the owner closes a request only while a donor is on it
  if (mode === "owner" && r.status === "inprogress") {
    actions.push({ key: "done", label: "Mark as done" }, { key: "cancel", label: "Cancel request" });
  }
  if (mode !== "owner") actions.push({ key: "status", label: "Update status" });
  actions.push({ key: "view", label: "View details", href: `/donation-requests/${r._id}` });
  if (mode !== "volunteer") {
    // a closed request can't be edited, and a finished one stays in the donor's history
    if (canEditRequest(r)) actions.push({ key: "edit", label: "Edit", href: `/dashboard/donation-requests/${r._id}/edit` });
    if (canDeleteRequest(r)) actions.push({ key: "delete", label: "Delete", destructive: true });
  }
  return {
    id: r._id,
    title: r.recipientName,
    // who posted it, for admin and volunteer lists
    by: mode === "owner" ? null : `by ${r.requesterName}`,
    status: r.status,
    // urgency only matters while the request is open
    urgency: open ? r.urgency : undefined,
    bloodGroup: r.bloodGroup,
    // "26 Dec 2026, 6:30 PM · Kawkhali, Rangamati"
    meta: `${formatDate(r.donationDate)}, ${formatTime(r.donationTime)} · ${[r.recipientUpazila, r.recipientDistrict].filter(Boolean).join(", ")}`,
    donor:
      r.donor && r.status !== "pending"
        ? `Donor: ${r.donor.name}${(r.unitsNeeded ?? 1) > 1 ? ` · ${Math.min(r.confirmedCount ?? 1, r.unitsNeeded ?? 1)} of ${r.unitsNeeded}` : ""}`
        : null,
    actions,
  };
}

export type UserActionKey = "block" | "unblock" | "make-volunteer" | "make-admin";

export function userRowCard(u: Me, self: boolean) {
  const actions: RowAction<UserActionKey>[] = [];
  if (!self) {
    actions.push(u.status === "active" ? { key: "block", label: "Block", destructive: true } : { key: "unblock", label: "Unblock" });
    if (u.role === "donor") actions.push({ key: "make-volunteer", label: "Make volunteer" });
    if (u.role !== "admin") actions.push({ key: "make-admin", label: "Make admin" });
  }
  return {
    id: u.id,
    title: u.name,
    self,
    email: u.email,
    image: u.image ?? null,
    bloodGroup: u.bloodGroup ?? null,
    role: u.role,
    status: u.status,
    // "Volunteer · Active"
    meta: `${u.role[0].toUpperCase()}${u.role.slice(1)} · ${u.status === "active" ? "Active" : "Blocked"}`,
    actions,
  };
}

export const canEditRequest = (r: { status: string }) => r.status === "pending" || r.status === "inprogress";
export const canDeleteRequest = (r: { status: string }) => r.status !== "done";
