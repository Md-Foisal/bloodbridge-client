import { cn } from "@/lib/utils";

interface Props extends Omit<React.ComponentProps<"section">, "title"> {
  title: string;
  description?: React.ReactNode;
  // sits on the right of the title: a count, a small button, a switch
  action?: React.ReactNode;
  titleId?: string;
  // no padding around the children, for tables and lists that run edge to edge
  flush?: boolean;
}

// the dashboard card: a small title row, then the content. one look for every logged-in screen
export default function Panel({ title, description, action, titleId, flush, className, children, ...props }: Props) {
  return (
    <section aria-labelledby={titleId} className={cn("rounded-xl border bg-card", className)} {...props}>
      <header className="flex items-start justify-between gap-4 px-5 pt-5 sm:px-6 sm:pt-6">
        <div className="min-w-0">
          <h2 id={titleId} className="text-[1.0625rem] leading-snug font-semibold tracking-tight">
            {title}
          </h2>
          {description && <p className="mt-1 text-sm leading-normal text-muted-foreground">{description}</p>}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </header>
      <div className={flush ? "pt-4" : "p-5 sm:p-6 sm:pt-5"}>{children}</div>
    </section>
  );
}
