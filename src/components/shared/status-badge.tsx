import { Badge } from "@/components/ui/badge";
import { STATUS_LABEL, type RequestStatus } from "@/lib/constants";
import { cn } from "@/lib/utils";

const tone: Record<RequestStatus, string> = {
  pending: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
  inprogress: "bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200",
  done: "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200",
  canceled: "bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
};

export default function StatusBadge({ status, className }: { status: RequestStatus; className?: string }) {
  return (
    <Badge variant="secondary" className={cn("border-0 font-medium", tone[status], className)}>
      {STATUS_LABEL[status] ?? status}
    </Badge>
  );
}

export function BloodBadge({ group, className }: { group: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-7 min-w-10 items-center justify-center rounded-md bg-primary/10 px-2 text-sm font-semibold text-primary",
        className,
      )}
    >
      {group}
    </span>
  );
}
