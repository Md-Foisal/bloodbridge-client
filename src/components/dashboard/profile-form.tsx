"use client";

import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, Lock, Pencil, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import AvatarUpload from "@/components/forms/avatar-upload";
import BloodGroupSelect from "@/components/forms/blood-group-select";
import LocationSelect from "@/components/forms/location-select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useProfileEditRequest } from "@/hooks/use-profile-edit-request";
import { endpoints, errorMessage } from "@/lib/api";
import { formatDate, initials } from "@/lib/format";
import type { Me } from "@/lib/types";
import { fieldLabel as label, fieldTransition as field, readOnlyField as asText } from "@/components/shared/field-look";
import { cleanPhone, phoneError } from "@/lib/phone";
import { cn } from "@/lib/utils";

type Values = { name: string; image: string; phone: string; bloodGroup: string; districtId: string; upazilaId: string; lastDonatedAt: string };

const toValues = (me: Me): Values => ({
  name: me.name,
  image: me.image ?? "",
  phone: me.phone ?? "",
  bloodGroup: me.bloodGroup ?? "",
  districtId: me.districtId ?? "",
  upazilaId: me.upazilaId ?? "",
  lastDonatedAt: me.lastDonatedAt ?? "",
});

const today = () => new Date().toLocaleDateString("en-CA");

// one field per hairline row: the label on the left, the value on the right. the inputs are the same
// in both states: read only they read as text, in edit mode the border and the fill come back
const row = "grid gap-0.5 border-b px-5 py-2.5 sm:py-2 last:border-b-0 sm:grid-cols-[11rem_minmax(0,1fr)] sm:items-center sm:gap-6 sm:px-6";
// the doc's profile form: read only at first, Edit on top, Save while editing, the email never changes
export default function ProfileForm({ me, className }: { me: Me; className?: string }) {
  const qc = useQueryClient();
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [values, setValues] = useState<Values>(() => toValues(me));
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const set = (patch: Partial<Values>) => setValues((v) => ({ ...v, ...patch }));
  // "Edit profile" in the page header turns on edit mode from outside, then scrolls here
  useProfileEditRequest(() => setEditing(true));

  function cancel() {
    setValues(toValues(me));
    setEditing(false);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (values.name.trim().length < 2) return toast.error("Please enter your name");
    if (!values.bloodGroup) return toast.error("Please pick your blood group");
    if (!values.districtId || !values.upazilaId) return toast.error("Please pick your district and upazila");
    if (values.lastDonatedAt && values.lastDonatedAt > today()) return toast.error("The last donation date can't be in the future");
    const badPhone = phoneError(values.phone);
    if (badPhone) return toast.error(badPhone);
    setSaving(true);
    try {
      const res = await endpoints.updateMe({
        name: values.name.trim(),
        image: values.image || undefined,
        // optional; only the requester and the donors of one request ever see it
        phone: cleanPhone(values.phone) || null,
        bloodGroup: values.bloodGroup as Me["bloodGroup"],
        districtId: values.districtId,
        upazilaId: values.upazilaId,
        lastDonatedAt: values.lastDonatedAt || null,
      });
      qc.setQueryData(["me"], res.data);
      setValues(toValues(res.data));
      toast.success("Profile updated");
      // back to the read only view, as the doc asks
      setEditing(false);
      router.refresh();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  const look = cn(field, !editing && asText);

  return (
    <section aria-labelledby="details-title" className={cn("overflow-hidden rounded-xl border bg-card", className)}>
      <header className="flex items-center gap-4 border-b px-5 py-4 sm:px-6">
        <Avatar className="size-11">
          <AvatarImage src={values.image || undefined} alt={me.name} className="object-cover" />
          <AvatarFallback>{initials(me.name)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <h2 id="details-title" className="text-[1.0625rem] leading-snug font-semibold tracking-tight">
            Personal details
          </h2>
          <p className="mt-0.5 text-sm leading-normal text-muted-foreground" aria-live="polite">
            {editing ? "Change what you need, then save." : "Read only. Press Edit to change them."}
          </p>
        </div>
        {editing ? (
          <Button variant="ghost" size="sm" onClick={cancel} disabled={saving}>
            <X /> Cancel
          </Button>
        ) : (
          <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
            <Pencil /> Edit
          </Button>
        )}
      </header>
      <form id="profile-form" onSubmit={save} className="scroll-mt-24" data-editing={editing || undefined}>
        {editing && (
          <div className={cn(row, "animate-in fade-in duration-200 motion-reduce:animate-none")}>
            <Label className={label}>Profile photo</Label>
            <AvatarUpload value={values.image} onChange={(image) => set({ image })} onUploadingChange={setUploading} />
          </div>
        )}
        <fieldset disabled={!editing} className="min-w-0">
          <div className={row}>
            <Label htmlFor="name" className={label}>
              Name
            </Label>
            <Input id="name" autoComplete="name" value={values.name} onChange={(e) => set({ name: e.target.value })} className={look} />
          </div>
          <div className={row}>
            <Label htmlFor="email" className={label}>
              Email
            </Label>
            {/* email is never editable */}
            <div className="min-w-0">
              <Input id="email" value={me.email} readOnly disabled className={cn(asText, "truncate", editing && "text-muted-foreground")} />
              {editing && (
                <p className="-mt-1 mb-1 inline-flex items-center gap-1.5 text-xs text-muted-foreground animate-in fade-in duration-200 motion-reduce:animate-none">
                  <Lock className="size-3" aria-hidden /> Your email can&apos;t be changed
                </p>
              )}
            </div>
          </div>
          <div className={row}>
            <Label htmlFor="phone" className={label}>
              Phone
            </Label>
            <div className="min-w-0">
              <Input
                id="phone"
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                value={values.phone}
                placeholder={editing ? "+880 1712 345678" : "Not set"}
                onChange={(e) => set({ phone: e.target.value })}
                className={cn(look, !editing && !values.phone && "placeholder:text-muted-foreground")}
              />
              {editing && (
                <p className="-mt-1 mb-1 inline-flex items-center gap-1.5 text-xs text-muted-foreground animate-in fade-in duration-200 motion-reduce:animate-none">
                  <Lock className="size-3" aria-hidden /> Optional. Shown only to the people matched with you on a request.
                </p>
              )}
            </div>
          </div>
          <BloodGroupSelect
            value={values.bloodGroup}
            onChange={(bloodGroup) => set({ bloodGroup })}
            disabled={!editing}
            className={row}
            labelClassName={label}
            triggerClassName={look}
          />
          <LocationSelect
            idPrefix="profile"
            districtId={values.districtId}
            upazilaId={values.upazilaId}
            disabled={!editing}
            onChange={(v) => set(v)}
            className={row}
            labelClassName={label}
            triggerClassName={look}
          />
          <div className={cn(row, "border-b-0")}>
            <Label htmlFor="lastDonatedAt" className={label}>
              Last donation
            </Label>
            <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1">
              <div className="relative min-w-0 flex-1">
                <Input
                  id="lastDonatedAt"
                  type="date"
                  max={today()}
                  value={values.lastDonatedAt}
                  onChange={(e) => set({ lastDonatedAt: e.target.value })}
                  // read only, the browser's own date format gives way to the one the rest of the site uses
                  className={cn(look, "scroll-mt-24", !editing && "text-transparent disabled:[-webkit-text-fill-color:transparent] [&::-webkit-calendar-picker-indicator]:hidden")}
                />
                {!editing && (
                  <span aria-hidden className={cn("pointer-events-none absolute inset-0 flex items-center font-medium", !values.lastDonatedAt && "font-normal text-muted-foreground")}>
                    {values.lastDonatedAt ? formatDate(values.lastDonatedAt) : "Not set"}
                  </span>
                )}
              </div>
              {editing && values.lastDonatedAt && (
                <button type="button" className="text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground" onClick={() => set({ lastDonatedAt: "" })}>
                  Clear the date
                </button>
              )}
            </div>
          </div>
        </fieldset>
        {editing && (
          <div className="flex items-center gap-3 border-t bg-muted/40 px-5 py-4 animate-in fade-in duration-200 motion-reduce:animate-none sm:px-6">
            <Button type="submit" disabled={saving || uploading}>
              {saving && <Loader2 className="animate-spin" />} Save
            </Button>
            <p className="text-sm text-muted-foreground">{uploading ? "Wait for the photo to finish uploading." : "The form goes back to read only after saving."}</p>
          </div>
        )}
      </form>
    </section>
  );
}
