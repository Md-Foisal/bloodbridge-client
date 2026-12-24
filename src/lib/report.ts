import type { ReportReason } from "./types";

export const REPORT_REASONS: { value: ReportReason; label: string }[] = [
  { value: "money", label: "Asking for money" },
  { value: "fake", label: "Looks fake" },
  { value: "filled", label: "Already filled" },
  { value: "other", label: "Other" },
];

export const REPORT_NOTE_MAX = 300;

export const reportLabel = (r?: string) => REPORT_REASONS.find((o) => o.value === r)?.label ?? "Other";
