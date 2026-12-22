"use client";

import Link from "next/link";
import { MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { REQUEST_STATUSES, STATUS_LABEL, type RequestStatus } from "@/lib/constants";
import type { RowAction } from "@/lib/row-cards";

// the "⋯" menu on a phone card. links open, the rest call onAction with their key.
// a "status" action opens the four statuses as a sub menu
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
  if (!actions.length) return null;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={label} disabled={disabled} className="-mr-2 shrink-0 text-muted-foreground">
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        {actions.map((a) =>
          a.key === "status" && onStatus ? (
            <DropdownMenuSub key={a.key}>
              <DropdownMenuSubTrigger>{a.label}</DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                <DropdownMenuRadioGroup value={status} onValueChange={(v) => v !== status && onStatus(v as RequestStatus)}>
                  {REQUEST_STATUSES.map((s) => (
                    <DropdownMenuRadioItem key={s} value={s}>
                      {STATUS_LABEL[s]}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          ) : a.href ? (
            <DropdownMenuItem key={a.key} asChild>
              <Link href={a.href}>{a.label}</Link>
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem key={a.key} variant={a.destructive ? "destructive" : "default"} onSelect={() => onAction?.(a.key)}>
              {a.label}
            </DropdownMenuItem>
          ),
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
