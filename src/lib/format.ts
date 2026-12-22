import { format, parseISO } from "date-fns";

export function formatDate(value?: string | null) {
  if (!value) return "-";
  try {
    return format(parseISO(value), "d MMM yyyy");
  } catch {
    return value;
  }
}

// "14:30" -> "2:30 PM"
export function formatTime(value?: string | null) {
  if (!value) return "-";
  const [h, m] = value.split(":").map(Number);
  if (Number.isNaN(h)) return value;
  const suffix = h >= 12 ? "PM" : "AM";
  return `${h % 12 || 12}:${String(m ?? 0).padStart(2, "0")} ${suffix}`;
}

export function formatTaka(amount: number) {
  return `৳${new Intl.NumberFormat("en-IN").format(amount)}`;
}

export function initials(name?: string | null) {
  if (!name) return "?";
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}
