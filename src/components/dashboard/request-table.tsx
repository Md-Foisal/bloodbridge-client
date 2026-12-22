"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Eye, MoreHorizontal, Pencil, Trash2, X } from "lucide-react";
import ConfirmDialog from "@/components/shared/confirm-dialog";
import StatusBadge, { BloodBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useRequestActions } from "@/hooks/use-request-actions";
import { REQUEST_STATUSES, STATUS_LABEL, type RequestStatus } from "@/lib/constants";
import { formatDate, formatTime } from "@/lib/format";
import type { DonationRequest } from "@/lib/types";

// owner: done / cancel while in progress, edit, delete. admin: same on every request and any status.
// volunteer: can only change the status
export type TableMode = "owner" | "admin" | "volunteer";

function IconAction({ label, children, ...props }: React.ComponentProps<typeof Button> & { label: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={label} {...props}>
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

export default function RequestTable({ requests, mode }: { requests: DonationRequest[]; mode: TableMode }) {
  const { setStatus, remove } = useRequestActions();
  const [toDelete, setToDelete] = useState<DonationRequest | null>(null);
  const showRequester = mode !== "owner";

  return (
    <>
      <div className="overflow-x-auto rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead>Recipient</TableHead>
              {showRequester && <TableHead>Requester</TableHead>}
              <TableHead>Location</TableHead>
              <TableHead>Date &amp; time</TableHead>
              <TableHead>Blood</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Donor</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {requests.map((r) => {
              const busy = (setStatus.isPending && setStatus.variables?.id === r._id) || (remove.isPending && remove.variables === r._id);
              return (
                <TableRow key={r._id}>
                  <TableCell className="font-medium">{r.recipientName}</TableCell>
                  {showRequester && (
                    <TableCell>
                      <p className="max-w-44 truncate">{r.requesterName}</p>
                      <p className="max-w-44 truncate text-sm text-muted-foreground" title={r.requesterEmail}>
                        {r.requesterEmail}
                      </p>
                    </TableCell>
                  )}
                  <TableCell>
                    <p className="whitespace-nowrap">{r.recipientUpazila}</p>
                    <p className="text-sm whitespace-nowrap text-muted-foreground">{r.recipientDistrict}</p>
                  </TableCell>
                  <TableCell>
                    <p className="whitespace-nowrap">{formatDate(r.donationDate)}</p>
                    <p className="text-sm whitespace-nowrap text-muted-foreground">{formatTime(r.donationTime)}</p>
                  </TableCell>
                  <TableCell>
                    <BloodBadge group={r.bloodGroup} />
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={r.status} />
                  </TableCell>
                  <TableCell>
                    {r.donor && r.status !== "pending" ? (
                      <>
                        <p className="max-w-44 truncate">{r.donor.name}</p>
                        <p className="max-w-44 truncate text-sm text-muted-foreground" title={r.donor.email}>
                          {r.donor.email}
                        </p>
                      </>
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      {mode === "owner" && r.status === "inprogress" && (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={busy}
                            onClick={() => setStatus.mutate({ id: r._id, status: "done" })}
                          >
                            <Check /> Done
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={busy}
                            onClick={() => setStatus.mutate({ id: r._id, status: "canceled" })}
                          >
                            <X /> Cancel
                          </Button>
                        </>
                      )}
                      {mode !== "owner" && (
                        <StatusMenu
                          value={r.status}
                          disabled={busy}
                          onChange={(status) => setStatus.mutate({ id: r._id, status })}
                        />
                      )}
                      {mode !== "volunteer" && (
                        <>
                          <IconAction label="Edit" asChild>
                            <Link href={`/dashboard/donation-requests/${r._id}/edit`}>
                              <Pencil />
                            </Link>
                          </IconAction>
                          <IconAction label="Delete" disabled={busy} onClick={() => setToDelete(r)} className="text-destructive">
                            <Trash2 />
                          </IconAction>
                        </>
                      )}
                      <IconAction label="View details" asChild>
                        <Link href={`/donation-requests/${r._id}`}>
                          <Eye />
                        </Link>
                      </IconAction>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
      <ConfirmDialog
        open={Boolean(toDelete)}
        onOpenChange={(open) => !open && setToDelete(null)}
        title="Delete this donation request?"
        description={toDelete ? `The request for ${toDelete.recipientName} will be removed for good.` : ""}
        confirmLabel="Delete"
        destructive
        loading={remove.isPending}
        onConfirm={() => toDelete && remove.mutate(toDelete._id, { onSuccess: () => setToDelete(null) })}
      />
    </>
  );
}

function StatusMenu({ value, onChange, disabled }: { value: RequestStatus; onChange: (s: RequestStatus) => void; disabled?: boolean }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" disabled={disabled}>
          Update status <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Set status</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup value={value} onValueChange={(v) => v !== value && onChange(v as RequestStatus)}>
          {REQUEST_STATUSES.map((s) => (
            <DropdownMenuRadioItem key={s} value={s}>
              {STATUS_LABEL[s]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
