import type { DonationRequest } from "./types";

export type StepState = "done" | "current" | "todo" | "canceled";
export interface ProgressStep {
  key: "posted" | "confirmed" | "donated" | "thanked" | "canceled";
  label: string;
  // ISO time when the step was reached, when known
  at: string | null;
  state: StepState;
}

type Req = Pick<
  DonationRequest,
  "status" | "createdAt" | "donors" | "unitsNeeded" | "confirmedCount" | "doneAt" | "thankedAt" | "canceledAt" | "confirmedAt" | "thankYouNote" | "statusHistory"
>;

const lastStatusAt = (r: Req, status: DonationRequest["status"]) =>
  [...(r.statusHistory ?? [])].reverse().find((h) => h.status === status)?.at ?? null;

// Posted → Donor confirmed (x of y) → Donated → Thanked; a canceled request ends with a muted Canceled step
export function requestProgress(r: Req): ProgressStep[] {
  const units = r.unitsNeeded ?? 1;
  const donors = r.donors ?? [];
  const confirmed = Math.min(units, r.confirmedCount ?? donors.length ?? 0);
  const firstConfirm = donors.map((d) => d.at).filter(Boolean).sort()[0] ?? null;
  const hasDonor = confirmed > 0 || r.status === "inprogress" || r.status === "done";
  const done = r.status === "done";
  const thanked = done && Boolean(r.thankedAt || r.thankYouNote);

  const steps: ProgressStep[] = [
    { key: "posted", label: "Posted", at: r.createdAt ?? null, state: "done" },
    {
      key: "confirmed",
      label: units > 1 ? `Donor confirmed (${confirmed} of ${units})` : "Donor confirmed",
      at: hasDonor ? firstConfirm : null,
      state: hasDonor ? "done" : "todo",
    },
  ];

  if (r.status === "canceled") {
    steps.push({ key: "canceled", label: "Canceled", at: r.canceledAt ?? lastStatusAt(r, "canceled"), state: "canceled" });
    return steps;
  }

  steps.push(
    { key: "donated", label: "Donated", at: done ? (r.doneAt ?? lastStatusAt(r, "done")) : null, state: done ? "done" : "todo" },
    { key: "thanked", label: "Thanked", at: thanked ? (r.thankedAt ?? null) : null, state: thanked ? "done" : "todo" },
  );
  // the first step not reached yet is the one in progress
  const next = steps.find((s) => s.state === "todo");
  if (next) next.state = "current";
  return steps;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// "22 Dec, 4:00 PM" in Dhaka time, the same on the server and in the browser
export function stepTime(iso: string | null) {
  if (!iso) return null;
  const t = new Date(iso);
  if (Number.isNaN(t.getTime())) return null;
  const d = new Date(t.getTime() + 6 * 3600_000);
  const h = d.getUTCHours();
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}, ${h % 12 || 12}:${String(d.getUTCMinutes()).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
}
