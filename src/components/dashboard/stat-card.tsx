import { NumberSkeleton } from "./skeletons";

interface Props {
  title: string;
  // undefined while the number loads: the card, its label and its hint are already there
  value?: string;
  icon: React.ReactNode;
  hint?: string;
}

// one number with its label, same look as the numbers under the home page hero
export default function StatCard({ title, value, icon, hint }: Props) {
  return (
    <div className="flex h-full flex-col rounded-xl border bg-card p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <p className="eyebrow text-[0.75rem]">{title}</p>
        <div aria-hidden className="-mt-1 -mr-1 flex size-9 shrink-0 items-center justify-center rounded-lg border text-muted-foreground [&_svg]:size-[1.125rem]">
          {icon}
        </div>
      </div>
      <p className="mt-4 text-[2.125rem] leading-none font-semibold tracking-tight tabular-nums" aria-busy={value === undefined}>
        {value ?? <NumberSkeleton className="block w-24" />}
      </p>
      {hint && <p className="mt-2.5 text-sm leading-snug text-muted-foreground">{hint}</p>}
    </div>
  );
}
