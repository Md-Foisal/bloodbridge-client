import { cn } from "@/lib/utils";

// every home section uses this wrapper and this heading, so they all line up
export function Section({
  id,
  labelledBy,
  className,
  children,
}: {
  id?: string;
  labelledBy: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={cn("scroll-mt-20 border-t", className)}>
      <div className="wrap py-16 md:py-20">{children}</div>
    </section>
  );
}

export function SectionHeading({
  id,
  title,
  children,
  className,
}: {
  id: string;
  title: string;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("max-w-2xl", className)}>
      <h2 id={id} className="heading-section">
        {title}
      </h2>
      {children && <p className="mt-3 text-[1.0625rem] leading-relaxed text-muted-foreground">{children}</p>}
    </div>
  );
}
