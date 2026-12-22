import { Inbox } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export default function EmptyState({ title, description, icon, action, className }: Props) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed bg-card px-6 py-14 text-center", className)}>
      <div className="flex size-12 items-center justify-center rounded-full border text-muted-foreground">
        {icon ?? <Inbox className="size-5" aria-hidden />}
      </div>
      <div className="space-y-1.5">
        <p className="heading-card">{title}</p>
        {description && <p className="mx-auto max-w-sm text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  );
}
