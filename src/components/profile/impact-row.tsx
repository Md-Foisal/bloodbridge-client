export interface ImpactItem {
  label: string;
  value: string;
  hint?: string;
}

// four numbers in one frame, split by hairlines
export default function ImpactRow({ items }: { items: ImpactItem[] }) {
  return (
    <section aria-label="Your impact" className="overflow-hidden rounded-xl border bg-border">
      <dl className="grid grid-cols-2 gap-px @3xl:grid-cols-4">
        {items.map((item) => (
          <div key={item.label} className="flex flex-col bg-card p-5 sm:px-6">
            <dt className="eyebrow text-[0.75rem]">{item.label}</dt>
            <dd className="mt-3 text-[1.75rem] leading-none font-semibold tracking-tight tabular-nums">{item.value}</dd>
            {item.hint && <dd className="mt-2 text-sm leading-snug text-muted-foreground">{item.hint}</dd>}
          </div>
        ))}
      </dl>
    </section>
  );
}
