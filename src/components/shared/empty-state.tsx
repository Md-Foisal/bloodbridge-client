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
    <div className={cn("flex flex-col items-center justify-center rounded-xl border border-dashed bg-card px-6 py-14 text-center", className)}>
      <div aria-hidden className="flex size-10 items-center justify-center rounded-lg border text-muted-foreground [&_svg]:size-[1.125rem]">
        {icon ?? <Inbox />}
      </div>
      <p className="mt-4 text-[1.0625rem] leading-snug font-semibold tracking-tight">{title}</p>
      {description && <p className="mx-auto mt-1 max-w-sm text-[0.9375rem] leading-normal text-muted-foreground">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
