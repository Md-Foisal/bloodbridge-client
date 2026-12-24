import { BloodBadge } from "@/components/shared/status-badge";
import { cn } from "@/lib/utils";

// phones: the list that stands in for a dashboard table below md
export function RowCardList({ label, framed, className, children }: { label: string; framed?: boolean; className?: string; children: React.ReactNode }) {
  return (
    <ul aria-label={label} className={cn("md:hidden", framed && "overflow-hidden rounded-xl border bg-card", className)}>
      {children}
    </ul>
  );
}

interface Props {
  title: React.ReactNode;
  // one quiet line under the title (who asked, the email)
  subtitle?: React.ReactNode;
  // an avatar before the title
  leading?: React.ReactNode;
  bloodGroup?: string | null;
  // the "⋯" menu
  menu: React.ReactNode;
  // the status chip and anything beside it
  chips: React.ReactNode;
  // date and place
  meta?: React.ReactNode;
  // one more line (the donor)
  note?: React.ReactNode;
  // a longer text that wraps, up to four lines (a story)
  text?: React.ReactNode;
}

// one table row as a card: title, blood group and menu on the first line, then the chips, then one or two quiet lines
export default function RowCard({ title, subtitle, leading, bloodGroup, menu, chips, meta, note, text }: Props) {
  return (
    <li className="border-b p-4 last:border-b-0" data-row-card>
      <div className="flex items-start gap-3">
        {leading}
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 leading-snug font-semibold">{title}</p>
          {subtitle && <p className="truncate text-sm text-muted-foreground">{subtitle}</p>}
        </div>
        {bloodGroup && <BloodBadge group={bloodGroup} variant="quiet" className="mt-px shrink-0" />}
        {menu}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1.5">{chips}</div>
      {meta && <p className="mt-2.5 text-sm leading-snug text-muted-foreground tabular-nums">{meta}</p>}
      {note && <p className="mt-1 truncate text-sm text-muted-foreground">{note}</p>}
      {text && <p className="mt-2 line-clamp-4 text-sm leading-relaxed">{text}</p>}
    </li>
  );
}
