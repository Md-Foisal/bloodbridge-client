"use client";

import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { clearToken } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { isProfileComplete } from "@/lib/profile-complete";
import AvatarUpload from "./avatar-upload";
import BloodGroupSelect from "./blood-group-select";
import LocationSelect from "./location-select";

function FieldError({ msg }: { msg?: string }) {
  return msg ? <p className="text-sm text-destructive">{msg}</p> : null;
}

// after a first google or facebook sign in: the name and photo come from there, the group and place from here
export default function CompleteProfileForm({ initial, next }: { initial: { name: string; image: string }; next: string }) {
  const router = useRouter();
  const [form, setForm] = useState({ name: initial.name, image: initial.image, bloodGroup: "", districtId: "", upazilaId: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const found: Record<string, string> = {};
    if (form.name.trim().length < 2) found.name = "Please enter your name";
    if (!form.bloodGroup) found.bloodGroup = "Please pick your blood group";
    if (!form.districtId || !form.upazilaId) found.place = "Please pick your district and upazila";
    setErrors(found);
    if (Object.keys(found).length || uploading) return;

    setSaving(true);
    const { error } = await authClient.updateUser({
      name: form.name.trim(),
      ...(form.image ? { image: form.image } : {}),
      bloodGroup: form.bloodGroup,
      districtId: form.districtId,
      upazilaId: form.upazilaId,
    });
    // fresh session cookie, so the next page already sees the finished profile
    const fresh = error ? null : await authClient.getSession({ query: { disableCookieCache: true } });
    setSaving(false);
    if (error || !isProfileComplete(fresh?.data?.user as Parameters<typeof isProfileComplete>[0])) {
      setErrors({ form: "Couldn't save your profile. Please try again." });
      return;
    }
    clearToken();
    toast.success("You're all set");
    router.push(next);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-6" noValidate>
      <div className="grid gap-2 rounded-lg border bg-muted/40 p-4">
        <Label>Profile photo</Label>
        <AvatarUpload value={form.image} onChange={(image) => set({ image })} onUploadingChange={setUploading} />
      </div>
      <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
        <div className="grid content-start gap-2">
          <Label htmlFor="name">Full name</Label>
          <Input id="name" autoComplete="name" value={form.name} onChange={(e) => set({ name: e.target.value })} />
          <FieldError msg={errors.name} />
        </div>
        <div className="grid content-start gap-2">
          <Label>Blood group</Label>
          <BloodGroupSelect value={form.bloodGroup} onChange={(bloodGroup) => set({ bloodGroup })} />
          <FieldError msg={errors.bloodGroup} />
        </div>
        <LocationSelect districtId={form.districtId} upazilaId={form.upazilaId} onChange={(v) => set(v)} idPrefix="complete" />
        {errors.place && (
          <div className="sm:col-span-2">
            <FieldError msg={errors.place} />
          </div>
        )}
      </div>
      {errors.form && (
        <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
          {errors.form}
        </p>
      )}
      <Button type="submit" size="lg" disabled={saving || uploading} className="w-full">
        {saving && <Loader2 className="animate-spin" />} Save and continue
      </Button>
    </form>
  );
}
