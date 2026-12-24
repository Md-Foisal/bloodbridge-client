"use client";

import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { errorMessage, fieldErrors } from "@/lib/api";
import { URGENCIES, URGENCY_LABEL, type Urgency } from "@/lib/constants";
import { districtName, upazilaName } from "@/lib/geo";
import { fieldLabel, readOnlyField } from "@/components/shared/field-look";
import type { DonationRequest, RequestInput } from "@/lib/types";
import { cn } from "@/lib/utils";
import BloodGroupSelect from "./blood-group-select";
import LocationSelect from "./location-select";

type Values = Omit<RequestInput, "bloodGroup"> & { bloodGroup: string };
type Errors = Partial<Record<keyof Values, string>>;

const URGENCY_HINT: Record<Urgency, string> = {
  critical: " (needed within hours)",
  urgent: " (needed within a day or two)",
  normal: " (planned)",
};

const UNITS = [1, 2, 3, 4] as const;

const today = () => new Date().toLocaleDateString("en-CA");
// "14:05", the same shape as the time input
const nowTime = () => new Date().toTimeString().slice(0, 5);

function fromRequest(r?: DonationRequest): Values {
  return {
    recipientName: r?.recipientName ?? "",
    recipientDistrictId: r?.recipientDistrictId ?? "",
    recipientUpazilaId: r?.recipientUpazilaId ?? "",
    hospitalName: r?.hospitalName ?? "",
    fullAddress: r?.fullAddress ?? "",
    bloodGroup: r?.bloodGroup ?? "",
    donationDate: r?.donationDate ?? "",
    donationTime: r?.donationTime ?? "",
    requestMessage: r?.requestMessage ?? "",
    urgency: r?.urgency ?? "normal",
    unitsNeeded: r?.unitsNeeded ?? 1,
  };
}

function validate(v: Values, isNew: boolean, before?: Pick<Values, "donationDate" | "donationTime">): Errors {
  const e: Errors = {};
  if (v.recipientName.trim().length < 2) e.recipientName = "Enter the recipient's name";
  if (!v.recipientDistrictId) e.recipientDistrictId = "Pick a district";
  if (!v.recipientUpazilaId) e.recipientUpazilaId = "Pick an upazila";
  if (v.hospitalName.trim().length < 3) e.hospitalName = "Enter the hospital name";
  if (v.fullAddress.trim().length < 5) e.fullAddress = "Enter the full address";
  if (!v.bloodGroup) e.bloodGroup = "Pick a blood group";
  if (!v.donationDate) e.donationDate = "Pick a date";
  else if (isNew && v.donationDate < today()) e.donationDate = "The date can't be in the past";
  if (!v.donationTime) e.donationTime = "Pick a time";
  // today with a time that has already gone by would be off the list at once
  // (an edit is only checked when the date or time changes, like the api)
  else if (
    v.donationDate === today() &&
    v.donationTime < nowTime() &&
    (isNew || v.donationDate !== before?.donationDate || v.donationTime !== before?.donationTime)
  )
    e.donationTime = "Pick a time later than now";
  if (v.requestMessage.trim().length < 10) e.requestMessage = "Tell donors why the blood is needed (at least 10 characters)";
  return e;
}

function Err({ msg }: { msg?: string }) {
  return msg ? <p className="text-sm text-destructive">{msg}</p> : null;
}

// one part of the form: what it is about on the left, its fields on the right
function Part({ id, title, text, children }: { id: string; title: string; text: string; children: React.ReactNode }) {
  return (
    <div role="group" aria-labelledby={id} className="grid gap-x-8 gap-y-4 border-b px-5 py-6 sm:px-6 lg:grid-cols-[13rem_minmax(0,1fr)]">
      <div>
        <h2 id={id} className="text-[1.0625rem] leading-snug font-semibold tracking-tight">
          {title}
        </h2>
        <p className="mt-1 text-sm leading-normal text-muted-foreground">{text}</p>
      </div>
      <div className="grid content-start gap-x-4 gap-y-5 sm:grid-cols-2">{children}</div>
    </div>
  );
}

interface Props {
  requester: { name: string; email: string };
  initial?: DonationRequest;
  // a new request filled from an old one ("Post again"); still created as new
  prefill?: DonationRequest;
  submitLabel: string;
  disabled?: boolean;
  // throw to keep the form open, the error message and field errors are shown here
  onSubmit: (values: RequestInput) => Promise<unknown>;
}

// used by both create and edit, requester name and email are read only
export default function RequestForm({ requester, initial, prefill, submitLabel, disabled, onSubmit }: Props) {
  const [values, setValues] = useState<Values>(() => fromRequest(initial ?? prefill));
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const set = (patch: Partial<Values>) => setValues((v) => ({ ...v, ...patch }));
  // can't ask for fewer donors than have already confirmed
  const minUnits = Math.max(1, initial?.confirmedCount ?? 0);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const found = validate(values, !initial, initial);
    setErrors(found);
    // field errors show under each field, no toast on top
    if (Object.keys(found).length) return;
    setSaving(true);
    try {
      await onSubmit({
        ...values,
        recipientName: values.recipientName.trim(),
        hospitalName: values.hospitalName.trim(),
        fullAddress: values.fullAddress.trim(),
        requestMessage: values.requestMessage.trim(),
        bloodGroup: values.bloodGroup as RequestInput["bloodGroup"],
        recipientDistrict: districtName(values.recipientDistrictId),
        recipientUpazila: upazilaName(values.recipientUpazilaId),
      });
    } catch (err) {
      // server side checks come back per field, show them under the inputs
      const perField = fieldErrors(err) as Errors;
      setErrors(perField);
      // a toast only when there is nothing to show under a field
      if (!Object.keys(perField).length) toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      <Part id="part-requester" title="Requester" text="Filled in from your account. It can't be changed here.">
        <div className="grid gap-1">
          <Label htmlFor="requesterName" className={fieldLabel}>
            Requester name
          </Label>
          <Input id="requesterName" value={requester.name} readOnly className={readOnlyField} />
        </div>
        <div className="grid gap-1">
          <Label htmlFor="requesterEmail" className={fieldLabel}>
            Requester email
          </Label>
          <Input id="requesterEmail" value={requester.email} readOnly className={cn(readOnlyField, "truncate")} />
        </div>
      </Part>

      <fieldset disabled={disabled} className="min-w-0">
        <Part id="part-recipient" title="Recipient" text="Who the blood is for and which group they need.">
          <div className="grid content-start gap-2">
            <Label htmlFor="recipientName">Recipient name</Label>
            <Input id="recipientName" value={values.recipientName} onChange={(e) => set({ recipientName: e.target.value })} aria-invalid={Boolean(errors.recipientName) || undefined} />
            <Err msg={errors.recipientName} />
          </div>
          <div className="grid content-start gap-2">
            <BloodGroupSelect value={values.bloodGroup} onChange={(bloodGroup) => set({ bloodGroup })} disabled={disabled} />
            <Err msg={errors.bloodGroup} />
          </div>
          <div className="grid content-start gap-2">
            <Label htmlFor="unitsNeeded">Donors needed</Label>
            <Select value={String(values.unitsNeeded ?? 1)} onValueChange={(v) => set({ unitsNeeded: Number(v) })} disabled={disabled}>
              <SelectTrigger id="unitsNeeded" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {UNITS.map((n) => (
                  <SelectItem key={n} value={String(n)} disabled={n < minUnits}>
                    {n === 1 ? "1 donor (one bag)" : `${n} donors (${n} bags)`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Err msg={errors.unitsNeeded} />
          </div>
        </Part>

        <Part id="part-place" title="Hospital" text="Where the donor should go. Only the district and upazila show in lists.">
          <LocationSelect
            idPrefix="recipient"
            districtLabel="Recipient district"
            upazilaLabel="Recipient upazila"
            districtId={values.recipientDistrictId}
            upazilaId={values.recipientUpazilaId}
            disabled={disabled}
            onChange={(v) => set({ recipientDistrictId: v.districtId, recipientUpazilaId: v.upazilaId })}
          />
          {(errors.recipientDistrictId || errors.recipientUpazilaId) && (
            <p className="-mt-3 text-sm text-destructive sm:col-span-2">{errors.recipientDistrictId || errors.recipientUpazilaId}</p>
          )}
          <div className="grid content-start gap-2">
            <Label htmlFor="hospitalName">Hospital name</Label>
            <Input
              id="hospitalName"
              placeholder="e.g. Dhaka Medical College Hospital"
              value={values.hospitalName}
              onChange={(e) => set({ hospitalName: e.target.value })}
              aria-invalid={Boolean(errors.hospitalName) || undefined}
            />
            <Err msg={errors.hospitalName} />
          </div>
          <div className="grid content-start gap-2">
            <Label htmlFor="fullAddress">Full address</Label>
            <Input
              id="fullAddress"
              placeholder="e.g. Zahir Raihan Rd, Dhaka"
              value={values.fullAddress}
              onChange={(e) => set({ fullAddress: e.target.value })}
              aria-invalid={Boolean(errors.fullAddress) || undefined}
            />
            <Err msg={errors.fullAddress} />
          </div>
        </Part>

        <Part id="part-time" title="Date and urgency" text="When the blood is needed. Critical and urgent requests are shown first.">
          <div className="grid content-start gap-2">
            <Label htmlFor="donationDate">Donation date</Label>
            <Input
              id="donationDate"
              type="date"
              min={initial ? undefined : today()}
              value={values.donationDate}
              onChange={(e) => set({ donationDate: e.target.value })}
              aria-invalid={Boolean(errors.donationDate) || undefined}
            />
            <Err msg={errors.donationDate} />
          </div>
          <div className="grid content-start gap-2">
            <Label htmlFor="donationTime">Donation time</Label>
            <Input
              id="donationTime"
              type="time"
              min={values.donationDate === today() ? nowTime() : undefined}
              value={values.donationTime}
              onChange={(e) => set({ donationTime: e.target.value })}
              aria-invalid={Boolean(errors.donationTime) || undefined}
            />
            <Err msg={errors.donationTime} />
          </div>
          <div className="grid content-start gap-2">
            <Label htmlFor="urgency">Urgency</Label>
            <Select value={values.urgency ?? "normal"} onValueChange={(v) => set({ urgency: v as Urgency })} disabled={disabled}>
              <SelectTrigger id="urgency" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {URGENCIES.map((u) => (
                  <SelectItem key={u} value={u}>
                    {URGENCY_LABEL[u]}
                    <span className="text-muted-foreground">{URGENCY_HINT[u]}</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Err msg={errors.urgency} />
          </div>
        </Part>

        <Part id="part-message" title="Message" text="Tell donors why the blood is needed and anything they should know.">
          <div className="grid gap-2 sm:col-span-2">
            <Label htmlFor="requestMessage">Request message</Label>
            <Textarea
              id="requestMessage"
              rows={5}
              placeholder="Why is the blood needed? Mention the patient's condition and anything a donor should know."
              value={values.requestMessage}
              onChange={(e) => set({ requestMessage: e.target.value })}
              aria-invalid={Boolean(errors.requestMessage) || undefined}
            />
            <Err msg={errors.requestMessage} />
          </div>
        </Part>
      </fieldset>

      <div className="flex flex-col gap-3 bg-muted/40 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
        <Button type="submit" disabled={saving || disabled} className="w-full sm:w-auto">
          {saving && <Loader2 className="animate-spin" />} {submitLabel}
        </Button>
        <p className="text-sm text-muted-foreground">
          {initial ? "Donors see the new details right away." : "It is posted as pending and stays open until a donor takes it."}
        </p>
      </div>
    </form>
  );
}
