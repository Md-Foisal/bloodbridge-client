"use client";

import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ApiError, endpoints, errorMessage } from "@/lib/api";
import { REPORT_NOTE_MAX, REPORT_REASONS } from "@/lib/report";
import type { ReportReason } from "@/lib/types";

// a quiet link for something that looks wrong; an admin reads it in Messages
export function ReportRequest({ id }: { id: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<ReportReason>("money");
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);
  const send = useMutation({
    mutationFn: () => endpoints.reportRequest(id, reason, note.trim()),
    onSuccess: () => {
      setSent(true);
      setOpen(false);
      toast.success("Thanks. An admin will look at it");
    },
    onError: (err) => {
      if (err instanceof ApiError && err.code === "ALREADY_REPORTED") {
        setSent(true);
        setOpen(false);
        toast("You've already reported this request");
        return;
      }
      toast.error(errorMessage(err));
    },
  });

  if (sent) return <p className="text-sm text-muted-foreground">Reported. Thanks for telling us.</p>;

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
        Report this request
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Report this request</DialogTitle>
            <DialogDescription>An admin will review it. The person who posted it won&apos;t see who reported it.</DialogDescription>
          </DialogHeader>
          <form
            className="grid gap-5"
            onSubmit={(e) => {
              e.preventDefault();
              send.mutate();
            }}
          >
            <fieldset className="grid gap-2">
              <legend className="mb-2 text-sm font-semibold">What&apos;s wrong?</legend>
              {REPORT_REASONS.map((o) => (
                <label key={o.value} className="flex cursor-pointer items-center gap-3 rounded-lg border px-3.5 py-2.5 has-checked:border-foreground">
                  <input type="radio" name="report-reason" value={o.value} checked={reason === o.value} onChange={() => setReason(o.value)} className="accent-foreground" />
                  <span className="text-[0.9375rem]">{o.label}</span>
                </label>
              ))}
            </fieldset>
            <div className="grid gap-2">
              <Label htmlFor="report-note">
                Note <span className="font-normal text-muted-foreground">(optional)</span>
              </Label>
              <Textarea id="report-note" value={note} maxLength={REPORT_NOTE_MAX} rows={3} onChange={(e) => setNote(e.target.value)} />
              <p className="text-right text-xs text-muted-foreground tabular-nums">
                {note.length}/{REPORT_NOTE_MAX}
              </p>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={send.isPending}>
                Cancel
              </Button>
              <Button type="submit" disabled={send.isPending}>
                {send.isPending && <Loader2 className="animate-spin" />} Send report
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
