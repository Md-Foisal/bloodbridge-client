import { Badge } from "@/components/ui/badge";
import { URGENCY_LABEL, type Urgency } from "@/lib/constants";
import { cn } from "@/lib/utils";

// same shape as the status badge: a dot plus the word, never colour alone
const tone: Record<Urgency, string> = {
  critical: "bg-primary text-primary-foreground",
  urgent: "border border-warn/60 bg-transparent text-warn",
  normal: "bg-muted text-muted-foreground",
};

export default function UrgencyBadge({
  urgency = "normal",
  hideNormal = false,
  className,
}: {
  urgency?: Urgency;
  hideNormal?: boolean;
  className?: string;
}) {
  if (hideNormal && urgency === "normal") return null;
  return (
    <Badge variant="secondary" className={cn("gap-1.5 border-transparent", tone[urgency] ?? tone.normal, className)}>
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {URGENCY_LABEL[urgency] ?? "Normal"}
    </Badge>
  );
}
