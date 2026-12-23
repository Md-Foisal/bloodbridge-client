import { REQUEST_STATUSES, type RequestStatus, STATUS_LABEL } from "./constants";

// the live line under a dashboard title: "6 total · 2 Pending · 1 In progress". each chip is also the filter for the list below

export interface HeaderChip {
  // what a click sets the filter to ("" = no filter)
  value: string;
  text: string;
  pressed: boolean;
}

const n = (x: number) => x.toLocaleString("en-US");

// requests: the total, then one chip per status that has any (in the app's status order)
export function requestChips(counts: { total: number; byStatus: Partial<Record<RequestStatus, number>> } | undefined, status: string): HeaderChip[] | null {
  if (!counts) return null;
  const chips: HeaderChip[] = [{ value: "", text: `${n(counts.total)} total`, pressed: !status }];
  for (const s of REQUEST_STATUSES) {
    const c = counts.byStatus[s] ?? 0;
    if (c > 0 || status === s) chips.push({ value: s, text: `${n(c)} ${STATUS_LABEL[s]}`, pressed: status === s });
  }
  return chips;
}

// users: "83 users · 2 blocked · 5 volunteers". the value is "status:blocked" or "role:volunteer"
export function userChips(counts: { total: number; blocked: number; volunteers: number } | undefined, f: { status: string; role: string }): HeaderChip[] | null {
  if (!counts) return null;
  const none = !f.status && !f.role;
  return [
    { value: "", text: `${n(counts.total)} ${counts.total === 1 ? "user" : "users"}`, pressed: none },
    { value: "status:blocked", text: `${n(counts.blocked)} blocked`, pressed: f.status === "blocked" && !f.role },
    { value: "role:volunteer", text: `${n(counts.volunteers)} ${counts.volunteers === 1 ? "volunteer" : "volunteers"}`, pressed: f.role === "volunteer" && !f.status },
  ];
}

// messages: "3 new · 6 total"
export function messageChips(counts: { new: number; total: number } | undefined, filter: string): HeaderChip[] | null {
  if (!counts) return null;
  return [
    { value: "new", text: `${n(counts.new)} new`, pressed: filter === "new" },
    { value: "", text: `${n(counts.total)} total`, pressed: !filter },
  ];
}

// the overview line under "Welcome back"
export const confirmLine = (inProgress: number) =>
  inProgress === 0 ? "All caught up" : `${n(inProgress)} ${inProgress === 1 ? "request needs" : "requests need"} your confirmation`;
