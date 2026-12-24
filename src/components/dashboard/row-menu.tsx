"use client";

import Link from "next/link";
import { Ban, Check, CheckCircle2, Eye, EyeOff, HandHeart, MoreHorizontal, Pencil, ShieldCheck, Trash2, X, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { REQUEST_STATUSES, STATUS_LABEL, type RequestStatus } from "@/lib/constants";
import type { RowAction } from "@/lib/row-cards";

// one icon per action key of "@/lib/row-cards"
const icons: Record<string, LucideIcon> = {
  done: Check,
  cancel: X,
  view: Eye,
  edit: Pencil,
  delete: Trash2,
  block: Ban,
  unblock: CheckCircle2,
  "make-volunteer": HandHeart,
  "make-admin": ShieldCheck,
  publish: CheckCircle2,
  hide: EyeOff,
};

function Icon({ name }: { name: string }) {
  const I = icons[name];
  return I ? <I /> : null;
}

// the "⋯" menu on a phone card. links open, the rest call onAction with their key.
// a "status" action lists the four statuses in the menu itself (a sub menu has no room on a phone).
// anything that destroys sits last, under a hairline
export default function RowMenu<K extends string>({
  label,
  actions,
  onAction,
  status,
  onStatus,
  disabled,
}: {
  label: string;
  actions: RowAction<K>[];
  onAction?: (key: K) => void;
  status?: RequestStatus;
  onStatus?: (s: RequestStatus) => void;
  disabled?: boolean;
}) {
  const statusAction = onStatus ? actions.find((a) => a.key === "status") : undefined;
  const plain = actions.filter((a) => a !== statusAction && !a.destructive);
  const danger = actions.filter((a) => a !== statusAction && a.destructive);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {/* a row with nothing to do (your own account) keeps the button in place, switched off */}
        <Button
          variant="ghost"
          size="icon"
          aria-label={label}
          disabled={disabled || !actions.length}
          className="-mt-1.5 -mr-2 -ml-1 shrink-0 text-muted-foreground hover:text-foreground"
        >
          <MoreHorizontal className="size-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        {statusAction && onStatus && (
          <>
            <DropdownMenuLabel>{statusAction.label}</DropdownMenuLabel>
            <DropdownMenuRadioGroup value={status} onValueChange={(v) => v !== status && onStatus(v as RequestStatus)}>
              {REQUEST_STATUSES.map((s) => (
                <DropdownMenuRadioItem key={s} value={s} className="py-2">
                  {STATUS_LABEL[s]}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
            {plain.length + danger.length > 0 && <DropdownMenuSeparator />}
          </>
        )}
        {plain.map((a) =>
          a.href ? (
            <DropdownMenuItem key={a.key} asChild className="py-2">
              <Link href={a.href}>
                <Icon name={a.key} /> {a.label}
              </Link>
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem key={a.key} className="py-2" onSelect={() => onAction?.(a.key)}>
              <Icon name={a.key} /> {a.label}
            </DropdownMenuItem>
          ),
        )}
        {plain.length > 0 && danger.length > 0 && <DropdownMenuSeparator />}
        {danger.map((a) => (
          <DropdownMenuItem key={a.key} variant="destructive" className="py-2" onSelect={() => onAction?.(a.key)}>
            <Icon name={a.key} /> {a.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
