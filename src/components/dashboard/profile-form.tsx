"use client";

import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, Pencil, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import AvatarUpload from "@/components/forms/avatar-upload";
import BloodGroupSelect from "@/components/forms/blood-group-select";
import LocationSelect from "@/components/forms/location-select";
import ErrorState from "@/components/shared/error-state";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardDescription, CardAction } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useMe } from "@/hooks/use-current-user";
import { EligibilityCard } from "./eligibility-card";
import { endpoints, errorMessage } from "@/lib/api";
import { initials } from "@/lib/format";
import type { Me } from "@/lib/types";

type Values = { name: string; image: string; bloodGroup: string; districtId: string; upazilaId: string; lastDonatedAt: string };

const toValues = (me: Me): Values => ({
  name: me.name,
  image: me.image ?? "",
  bloodGroup: me.bloodGroup ?? "",
  districtId: me.districtId ?? "",
  upazilaId: me.upazilaId ?? "",
  lastDonatedAt: me.lastDonatedAt ?? "",
});

const today = () => new Date().toLocaleDateString("en-CA");

export default function ProfileForm() {
  const me = useMe();
  if (me.isPending) return <Skeleton className="h-[520px] max-w-3xl rounded-xl" />;
  if (me.isError) return <ErrorState message={errorMessage(me.error)} onRetry={() => me.refetch()} />;
  return (
    <div className="grid max-w-3xl gap-6">
      <EligibilityCard me={me.data} />
      <ProfileCard me={me.data} />
    </div>
  );
}

function ProfileCard({ me }: { me: Me }) {
  const qc = useQueryClient();
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [values, setValues] = useState<Values>(() => toValues(me));
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const set = (patch: Partial<Values>) => setValues((v) => ({ ...v, ...patch }));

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
    setSaving(true);
    try {
      const res = await endpoints.updateMe({
        name: values.name.trim(),
        image: values.image || undefined,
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

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-4">
          <Avatar className="size-16">
            <AvatarImage src={values.image || undefined} alt={me.name} className="object-cover" />
            <AvatarFallback>{initials(me.name)}</AvatarFallback>
          </Avatar>
          <div className="space-y-1">
            <h2 className="heading-card">{me.name}</h2>
            <CardDescription className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="capitalize">
                {me.role}
              </Badge>
              <Badge variant={me.status === "active" ? "outline" : "destructive"} className="capitalize">
                {me.status}
              </Badge>
            </CardDescription>
          </div>
        </div>
        <CardAction>
          {editing ? (
            <Button variant="ghost" size="sm" onClick={cancel} disabled={saving}>
              <X /> Cancel
            </Button>
          ) : (
            <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
              <Pencil /> Edit
            </Button>
          )}
        </CardAction>
      </CardHeader>
      <CardContent>
        <form onSubmit={save} className="grid gap-5">
          {editing && (
            <div className="grid gap-2">
              <Label>Profile photo</Label>
              <AvatarUpload value={values.image} onChange={(image) => set({ image })} onUploadingChange={setUploading} />
            </div>
          )}
          <fieldset disabled={!editing} className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" value={values.name} onChange={(e) => set({ name: e.target.value })} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              {/* email is never editable */}
              <Input id="email" value={me.email} readOnly disabled className="bg-muted" />
            </div>
            <BloodGroupSelect value={values.bloodGroup} onChange={(bloodGroup) => set({ bloodGroup })} disabled={!editing} />
            <div className="hidden sm:block" />
            <LocationSelect
              idPrefix="profile"
              districtId={values.districtId}
              upazilaId={values.upazilaId}
              disabled={!editing}
              onChange={(v) => set(v)}
            />
            <div className="grid gap-2">
              <Label htmlFor="lastDonatedAt">Last donation date (optional)</Label>
              <Input
                id="lastDonatedAt"
                type="date"
                max={today()}
                value={values.lastDonatedAt}
                onChange={(e) => set({ lastDonatedAt: e.target.value })}
              />
              {editing && values.lastDonatedAt && (
                <button type="button" className="justify-self-start text-sm text-muted-foreground underline underline-offset-4" onClick={() => set({ lastDonatedAt: "" })}>
                  Clear the date
                </button>
              )}
            </div>
          </fieldset>
          {editing && (
            <div>
              <Button type="submit" disabled={saving || uploading}>
                {saving && <Loader2 className="animate-spin" />} Save
              </Button>
            </div>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
