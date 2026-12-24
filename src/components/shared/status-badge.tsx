import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { STATUS_LABEL, type RequestStatus } from "@/lib/constants";
import { cn } from "@/lib/utils";

// a coloured dot plus the word, so the status never depends on colour alone
const tone: Record<RequestStatus, string> = {
  pending: "bg-warn/12 text-warn",
  inprogress: "bg-info/12 text-info",
  done: "bg-success/12 text-success",
  canceled: "bg-muted text-muted-foreground",
};

export default function StatusBadge({ status, className }: { status: RequestStatus; className?: string }) {
  return (
    <Badge variant="secondary" className={cn("gap-1.5 border-0", tone[status], className)}>
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {STATUS_LABEL[status] ?? status}
    </Badge>
  );
}

// solid red on cards. "quiet" is for tables, where a column of red discs would shout
export function BloodBadge({ group, variant = "solid", className }: { group: string; variant?: "solid" | "quiet"; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-7 min-w-11 items-center justify-center rounded-full px-2.5 text-sm font-bold tracking-tight tabular-nums",
        variant === "solid" ? "bg-primary text-primary-foreground" : "border border-primary/35 text-primary",
        className,
      )}
    >
      {group.replace("-", "−")}
    </span>
  );
}

// a pending request whose day has gone by: it is off the public list and the map until the date changes
export function DatePassed({ id, canUpdate, className }: { id: string; canUpdate?: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex flex-wrap items-center gap-x-2 gap-y-1", className)}>
      <Badge variant="secondary" className="h-5 gap-1.5 border-0 bg-muted px-2 text-[0.6875rem] text-muted-foreground">
        <span aria-hidden className="size-1.5 rounded-full bg-current" />
        Date passed
      </Badge>
      {canUpdate && (
        <Link href={`/dashboard/donation-requests/${id}/edit#donationDate`} className="text-sm font-semibold underline underline-offset-4 hover:text-primary">
          Update date
        </Link>
      )}
    </span>
  );
}
