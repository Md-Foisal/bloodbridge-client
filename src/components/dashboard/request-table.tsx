"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, ChevronDown, CopyPlus, Eye, ListChecks, Pencil, Trash2, X } from "lucide-react";
import ConfirmDialog from "@/components/shared/confirm-dialog";
import UrgencyBadge from "@/components/shared/urgency-badge";
import StatusBadge, { BloodBadge, DatePassed } from "@/components/shared/status-badge";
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
import { cn } from "@/lib/utils";
import { postAgainHref } from "@/lib/post-again";
import { requestRowCard } from "@/lib/row-cards";
import RowCard, { RowCardList } from "./row-cards";
import RowMenu from "./row-menu";

// owner: done / cancel while in progress, edit, delete. admin: same on every request and any status.
// volunteer: can only change the status
export type TableMode = "owner" | "admin" | "volunteer";

function IconAction({ label, children, className, ...props }: React.ComponentProps<typeof Button> & { label: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={label} className={cn("text-muted-foreground hover:text-foreground", className)} {...props}>
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

// framed: the table draws its own card. the list pages turn it off and put the toolbar and the pages in the same frame
export default function RequestTable({ requests, mode, framed = true }: { requests: DonationRequest[]; mode: TableMode; framed?: boolean }) {
  const { setStatus, remove } = useRequestActions();
  const [toDelete, setToDelete] = useState<DonationRequest | null>(null);
  const showRequester = mode !== "owner";
  const busyId = setStatus.isPending ? setStatus.variables?.id : remove.isPending ? remove.variables : null;

  return (
    <>
      {/* below md the same rows are cards, the table is for wider screens */}
      <RowCardList label="Donation requests" framed={framed}>
        {requests.map((r) => {
          const c = requestRowCard(r, mode);
          return (
            <RowCard
              key={c.id}
              title={<span className="truncate">{c.title}</span>}
              subtitle={c.by}
              bloodGroup={c.bloodGroup}
              chips={
                <>
                  <StatusBadge status={c.status} />
                  {r.datePassed ? <DatePassed id={r._id} canUpdate={mode !== "volunteer"} /> : c.urgency && <UrgencyBadge urgency={c.urgency} hideNormal />}
                </>
              }
              meta={c.meta}
              note={c.donor}
              menu={
                <RowMenu
                  label={`Actions for ${c.title}`}
                  actions={c.actions}
                  disabled={busyId === r._id}
                  status={r.status}
                  onStatus={(status) => setStatus.mutate({ id: r._id, status })}
                  onAction={(key) => {
                    if (key === "done") setStatus.mutate({ id: r._id, status: "done", thanks: mode === "owner" });
                    if (key === "cancel") setStatus.mutate({ id: r._id, status: "canceled" });
                    if (key === "delete") setToDelete(r);
                  }}
                />
              }
            />
          );
        })}
      </RowCardList>
      <div className={framed ? "hidden overflow-x-auto rounded-xl border bg-card md:block" : "hidden overflow-x-auto md:block"}>
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead>Recipient</TableHead>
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
              const open = r.status === "pending" || r.status === "inprogress";
              const busy = (setStatus.isPending && setStatus.variables?.id === r._id) || (remove.isPending && remove.variables === r._id);
              return (
                <TableRow key={r._id}>
                  <TableCell>
                    <p className="max-w-24 truncate font-semibold" title={r.recipientName}>
                      {r.recipientName}
                    </p>
                    {showRequester && (
                      <p className="max-w-24 truncate text-sm text-muted-foreground" title={`${r.requesterName} (${r.requesterEmail})`}>
                        by {r.requesterName}
                      </p>
                    )}
                  </TableCell>
                  <TableCell>
                    <p className="max-w-24 truncate" title={r.recipientUpazila}>
                      {r.recipientUpazila}
                    </p>
                    <p className="max-w-24 truncate text-sm text-muted-foreground" title={r.recipientDistrict}>
                      {r.recipientDistrict}
                    </p>
                  </TableCell>
                  <TableCell className="tabular-nums">
                    <p className="whitespace-nowrap">{formatDate(r.donationDate)}</p>
                    <p className="text-sm whitespace-nowrap text-muted-foreground">{formatTime(r.donationTime)}</p>
                  </TableCell>
                  <TableCell>
                    <BloodBadge group={r.bloodGroup} variant="quiet" />
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col items-start gap-1">
                      <StatusBadge status={r.status} />
                      {/* how soon it is needed only matters while the request is open */}
                      {r.datePassed ? (
                        <DatePassed id={r._id} canUpdate={mode !== "volunteer"} />
                      ) : (
                        open && <UrgencyBadge urgency={r.urgency} hideNormal className="h-5 px-2 text-[0.6875rem]" />
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    {r.donor && r.status !== "pending" ? (
                      <>
                        <p className="max-w-24 truncate" title={r.donor.name}>
                          {r.donor.name}
                        </p>
                        <p className="max-w-24 truncate text-sm text-muted-foreground" title={r.donor.email}>
                          {r.donor.email}
                        </p>
                        {(r.unitsNeeded ?? 1) > 1 && (
                          <p className="text-sm whitespace-nowrap text-muted-foreground tabular-nums">
                            {Math.min(r.confirmedCount ?? 1, r.unitsNeeded ?? 1)} of {r.unitsNeeded} donors
                          </p>
                        )}
                      </>
                    ) : (
                      <span className="text-muted-foreground" aria-label="No donor yet">
                        –
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-0.5">
                      {mode === "owner" && r.status === "inprogress" && (
                        <>
                          <Button
                            size="icon-sm"
                            variant="outline"
                            disabled={busy}
                            aria-label="Done"
                            title="Mark as done"
                            onClick={() => setStatus.mutate({ id: r._id, status: "done", thanks: true })}
                          >
                            <Check />
                          </Button>
                          <Button
                            size="icon-sm"
                            variant="outline"
                            disabled={busy}
                            aria-label="Cancel"
                            className="mr-1"
                            title="Cancel this request"
                            onClick={() => setStatus.mutate({ id: r._id, status: "canceled" })}
                          >
                            <X />
                          </Button>
                        </>
                      )}
                      {mode !== "owner" && (
                        <StatusMenu
                          compact={mode === "admin"}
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
                          <IconAction label="Delete" disabled={busy} onClick={() => setToDelete(r)} className="hover:bg-destructive/10 hover:text-destructive dark:hover:bg-destructive/20">
                            <Trash2 />
                          </IconAction>
                        </>
                      )}
                      <IconAction label="View details" asChild>
                        <Link href={`/donation-requests/${r._id}`}>
                          <Eye />
                        </Link>
                      </IconAction>
                      {mode === "owner" && (
                        <IconAction label="Post again" asChild>
                          <Link href={postAgainHref(r._id)}>
                            <CopyPlus />
                          </Link>
                        </IconAction>
                      )}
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
        description={
          !toDelete
            ? ""
            : toDelete.status === "done"
              ? `The request for ${toDelete.recipientName} will be removed from the lists. It stays in the donor's history.`
              : `The request for ${toDelete.recipientName} will be removed for good.`
        }
        confirmLabel="Delete"
        destructive
        loading={remove.isPending}
        onConfirm={() => toDelete && remove.mutate(toDelete._id, { onSuccess: () => setToDelete(null) })}
      />
    </>
  );
}

// the volunteer's only action gets its word, the admin's row has four actions so it is an icon there
function StatusMenu({ value, onChange, disabled, compact }: { value: RequestStatus; onChange: (s: RequestStatus) => void; disabled?: boolean; compact?: boolean }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {compact ? (
          <Button variant="ghost" size="icon-sm" disabled={disabled} aria-label="Update status" title="Update status" className="text-muted-foreground hover:text-foreground">
            <ListChecks />
          </Button>
        ) : (
          <Button variant="outline" size="sm" disabled={disabled} aria-label="Update status" title="Update status" className="mr-1">
            Status <ChevronDown />
          </Button>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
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
