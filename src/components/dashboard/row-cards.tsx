"use client";

import Link from "next/link";
import { Ban, Check, CheckCircle2, Eye, HandHeart, ListChecks, MoreHorizontal, Pencil, ShieldCheck, Trash2, X, type LucideIcon } from "lucide-react";
import { BloodBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

// the shape "@/lib/row-cards" returns for one table row
export interface RowCardAction {
  key: string;
  label: string;
  href?: string;
  destructive?: boolean;
}
export interface RowCard {
  title: string;
  status: { label: string; tone: string };
  bloodGroup?: string | null;
  // "23 Dec · Sylhet"
  meta: string;
  actions: RowCardAction[];
}

// the same colours as the status badges of the tables. a tone can also be the status itself
const tones: Record<string, string> = {
  warn: "bg-warn/12 text-warn",
  pending: "bg-warn/12 text-warn",
  info: "bg-info/12 text-info",
  inprogress: "bg-info/12 text-info",
  success: "bg-success/12 text-success",
  done: "bg-success/12 text-success",
  active: "bg-success/12 text-success",
  danger: "bg-destructive/12 text-destructive",
  destructive: "bg-destructive/12 text-destructive",
  blocked: "bg-destructive/12 text-destructive",
};
const quiet = "bg-muted text-muted-foreground";

const icons: [RegExp, LucideIcon][] = [
  [/view|detail/i, Eye],
  [/edit/i, Pencil],
  [/delete|remove/i, Trash2],
  [/unblock|activate/i, CheckCircle2],
  [/block/i, Ban],
  [/volunteer/i, HandHeart],
  [/admin/i, ShieldCheck],
  [/cancel/i, X],
  [/done/i, Check],
  [/status|progress|pending/i, ListChecks],
];

function ActionIcon({ name }: { name: string }) {
  const Icon = icons.find(([re]) => re.test(name))?.[1];
  return Icon ? <Icon /> : null;
}

interface Props<T> {
  rows: T[];
  rowKey: (row: T) => string;
  card: (row: T) => RowCard;
  // called with the action's key, the table's own handler for that key runs
  onAction: (key: string, row: T) => void;
  // the row with a change on its way
  busyKey?: string | null;
  // an avatar before the title
  leading?: (row: T) => React.ReactNode;
  // one quiet line under the title (who asked, the email)
  subtitle?: (row: T) => React.ReactNode;
  // more chips after the status chip
  chips?: (row: T) => React.ReactNode;
  // one more line under the date and place
  note?: (row: T) => React.ReactNode;
  framed?: boolean;
  className?: string;
}

// phones: one card per table row. title, blood group, status, date and place, every action in the "more" menu
export default function RowCards<T>({ rows, rowKey, card, onAction, busyKey, leading, subtitle, chips, note, framed, className }: Props<T>) {
  return (
    <ul className={cn("md:hidden", framed && "overflow-hidden rounded-xl border bg-card", className)}>
      {rows.map((row) => {
        const id = rowKey(row);
        const c = card(row);
        const sub = subtitle?.(row);
        const extra = note?.(row);
        const plain = c.actions.filter((a) => !a.destructive);
        const danger = c.actions.filter((a) => a.destructive);
        return (
          <li key={id} className="border-b p-4 last:border-b-0">
            <div className="flex items-start gap-3">
              {leading?.(row)}
              <div className="min-w-0 flex-1">
                <p className="truncate leading-snug font-semibold">{c.title}</p>
                {sub && <p className="truncate text-sm text-muted-foreground">{sub}</p>}
              </div>
              {c.bloodGroup && <BloodBadge group={c.bloodGroup} variant="quiet" className="mt-px shrink-0" />}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    disabled={busyKey === id || c.actions.length === 0}
                    aria-label={`Actions for ${c.title}`}
                    className="-mt-1.5 -mr-2 -ml-1 shrink-0 text-muted-foreground hover:text-foreground"
                  >
                    <MoreHorizontal className="size-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  {plain.map((a) =>
                    a.href ? (
                      <DropdownMenuItem key={a.key} asChild className="py-2">
                        <Link href={a.href}>
                          <ActionIcon name={a.key} /> {a.label}
                        </Link>
                      </DropdownMenuItem>
                    ) : (
                      <DropdownMenuItem key={a.key} className="py-2" onSelect={() => onAction(a.key, row)}>
                        <ActionIcon name={a.key} /> {a.label}
                      </DropdownMenuItem>
                    ),
                  )}
                  {plain.length > 0 && danger.length > 0 && <DropdownMenuSeparator />}
                  {danger.map((a) => (
                    <DropdownMenuItem key={a.key} variant="destructive" className="py-2" onSelect={() => onAction(a.key, row)}>
                      <ActionIcon name={a.key} /> {a.label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
              <Badge variant="secondary" className={cn("gap-1.5 border-0", tones[c.status.tone] ?? quiet)}>
                <span aria-hidden className="size-1.5 rounded-full bg-current" />
                {c.status.label}
              </Badge>
              {chips?.(row)}
            </div>
            {c.meta && <p className="mt-2.5 text-sm leading-snug text-muted-foreground tabular-nums">{c.meta}</p>}
            {extra && <p className="mt-1 truncate text-sm text-muted-foreground">{extra}</p>}
          </li>
        );
      })}
    </ul>
  );
}
