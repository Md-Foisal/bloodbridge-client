"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Heart, Loader2, Phone, UserMinus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { endpoints, errorMessage } from "@/lib/api";
import { donorList, unitsLine, WITHDRAW_REASONS } from "@/lib/request-donors";
import type { DonationRequest, WithdrawReason } from "@/lib/types";
import { cn } from "@/lib/utils";

export const NOTE_MAX = 300;

function useSave(id: string) {
  const qc = useQueryClient();
  return (res: { data: DonationRequest }) => {
    qc.setQueryData(["requests", "one", id], res.data);
    qc.invalidateQueries({ queryKey: ["requests"] });
    qc.invalidateQueries({ queryKey: ["me"] });
  };
}

// the people who confirmed, with the phone only where the api sends it (the requester's own view)
export function DonorList({ r, className }: { r: DonationRequest; className?: string }) {
  const donors = donorList(r);
  if (!donors.length) return null;
  return (
    <ul className={cn("divide-y", className)}>
      {donors.map((d) => (
        <li key={d.id} className="py-2.5 first:pt-0 last:pb-0">
          <p className="font-semibold break-words">{d.name}</p>
          <p className="text-sm break-all text-muted-foreground">{d.email}</p>
          {d.phone && (
            <a href={`tel:${d.phone.replace(/\s/g, "")}`} className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline">
              <Phone className="size-3.5" aria-hidden /> {d.phone}
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}

// "2 of 3 donors confirmed": only for a request that needs more than one donor
export function UnitsLine({ r, className }: { r: DonationRequest; className?: string }) {
  const line = unitsLine(r);
  if (!line) return null;
  const units = r.unitsNeeded ?? 1;
  const got = Math.min(r.confirmedCount ?? 0, units);
  return (
    <div className={className}>
      <p className="text-sm font-semibold tabular-nums">{line}</p>
      <div className="mt-1.5 flex gap-1" aria-hidden>
        {Array.from({ length: units }, (_, i) => (
          <span key={i} className={cn("h-1.5 flex-1 rounded-full", i < got ? "bg-foreground" : "bg-border")} />
        ))}
      </div>
    </div>
  );
}

// "I can't make it": the donor leaves with a short reason and the requester is told
export function WithdrawButton({ r }: { r: DonationRequest }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<WithdrawReason>("schedule");
  const save = useSave(r._id);
  const leave = useMutation({
    mutationFn: () => endpoints.withdraw(r._id, reason),
    onSuccess: (res) => {
      save(res);
      setOpen(false);
      toast.success("Done. The requester knows you can't make it");
    },
    onError: (err) => toast.error(errorMessage(err)),
  });
  return (
    <>
      <Button variant="outline" className="mt-5 w-full" onClick={() => setOpen(true)}>
        <UserMinus /> I can&apos;t make it
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Can&apos;t make it?</DialogTitle>
            <DialogDescription>
              {r.requesterName} will be told right away, so they can look for another donor. Thanks for letting them know.
            </DialogDescription>
          </DialogHeader>
          <form
            className="grid gap-5"
            onSubmit={(e) => {
              e.preventDefault();
              leave.mutate();
            }}
          >
            <fieldset className="grid gap-2">
              <legend className="mb-2 text-sm font-semibold">What happened?</legend>
              {WITHDRAW_REASONS.map((o) => (
                <label key={o.value} className="flex cursor-pointer items-center gap-3 rounded-lg border px-3.5 py-2.5 has-checked:border-foreground">
                  <input type="radio" name="reason" value={o.value} checked={reason === o.value} onChange={() => setReason(o.value)} className="accent-foreground" />
                  <span className="text-[0.9375rem]">{o.label}</span>
                </label>
              ))}
            </fieldset>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={leave.isPending}>
                Keep my place
              </Button>
              <Button type="submit" disabled={leave.isPending}>
                {leave.isPending && <Loader2 className="animate-spin" />} Tell the requester
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

// the requester's word on a finished request: the donation happened, with an optional thank-you
export function ThankYouButton({ r }: { r: DonationRequest }) {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const save = useSave(r._id);
  // "Say thank you" on the toast after marking it done lands here with #thanks
  useEffect(() => {
    if (window.location.hash !== "#thanks") return;
    const f = requestAnimationFrame(() => setOpen(true));
    return () => cancelAnimationFrame(f);
  }, []);
  const names = donorList(r).map((d) => d.name.split(" ")[0]);
  const who = names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0] || "the donor";
  const send = useMutation({
    mutationFn: () => endpoints.confirmDonation(r._id, note.trim()),
    onSuccess: (res) => {
      save(res);
      setOpen(false);
      toast.success(note.trim() ? `Your thank-you is on its way to ${who}` : "Thanks for confirming");
    },
    onError: (err) => toast.error(errorMessage(err)),
  });
  return (
    <>
      <Button variant="outline" className="mt-5 w-full" onClick={() => setOpen(true)}>
        <Heart /> {r.confirmedByRequester ? "Say thank you" : `Did ${who} donate?`}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{r.confirmedByRequester ? `Thank ${who}` : `Did ${who} donate?`}</DialogTitle>
            <DialogDescription>
              {r.confirmedByRequester
                ? "A few words mean a lot. They'll see it in their donation history."
                : "Confirm it happened, and add a few words if you like. They'll see it in their donation history and on their certificate."}
            </DialogDescription>
          </DialogHeader>
          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              send.mutate();
            }}
          >
            <div className="grid gap-1.5">
              <Label htmlFor="thanks">Thank-you note {r.confirmedByRequester ? "" : "(optional)"}</Label>
              <Textarea
                id="thanks"
                value={note}
                maxLength={NOTE_MAX}
                rows={4}
                required={r.confirmedByRequester}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Thank you for coming so quickly. She's doing well."
              />
              <p className="text-right text-sm text-muted-foreground tabular-nums">
                {note.length}/{NOTE_MAX}
              </p>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={send.isPending}>
                Not now
              </Button>
              <Button type="submit" disabled={send.isPending}>
                {send.isPending && <Loader2 className="animate-spin" />} {r.confirmedByRequester ? "Send thanks" : "Yes, they donated"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
