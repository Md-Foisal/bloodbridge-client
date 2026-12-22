"use client";

import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { SITE_NAME } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { clearToken } from "@/lib/api";
import { signUp } from "@/lib/auth-client";
import { districtName, upazilaName } from "@/lib/geo";
import { isEmail, passwordProblem } from "@/lib/validation";
import AvatarUpload from "./avatar-upload";
import BloodGroupSelect from "./blood-group-select";
import LocationSelect from "./location-select";
import PasswordInput from "./password-input";

const empty = {
  name: "",
  email: "",
  image: "",
  bloodGroup: "",
  districtId: "",
  upazilaId: "",
  password: "",
  confirmPassword: "",
};

type Errors = Partial<Record<keyof typeof empty, string>>;

function validate(f: typeof empty): Errors {
  const e: Errors = {};
  if (f.name.trim().length < 2) e.name = "Please enter your full name";
  if (!isEmail(f.email)) e.email = "Please enter a valid email";
  if (!f.image) e.image = "Please upload a profile photo";
  if (!f.bloodGroup) e.bloodGroup = "Please pick your blood group";
  if (!f.districtId) e.districtId = "Please pick your district";
  if (!f.upazilaId) e.upazilaId = "Please pick your upazila";
  const p = passwordProblem(f.password);
  if (p) e.password = p;
  if (f.confirmPassword !== f.password) e.confirmPassword = "Passwords don't match";
  return e;
}

function FieldError({ msg }: { msg?: string }) {
  return msg ? <p className="text-sm text-destructive">{msg}</p> : null;
}

export default function RegisterForm({ initialBloodGroup = "" }: { initialBloodGroup?: string }) {
  const router = useRouter();
  const [form, setForm] = useState({ ...empty, bloodGroup: initialBloodGroup });
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const set = (patch: Partial<typeof empty>) => setForm((f) => ({ ...f, ...patch }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) {
      toast.error(Object.values(found)[0]);
      return;
    }
    setLoading(true);
    const { error } = await signUp.email({
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      password: form.password,
      image: form.image,
      bloodGroup: form.bloodGroup,
      districtId: form.districtId,
      district: districtName(form.districtId),
      upazilaId: form.upazilaId,
      upazila: upazilaName(form.upazilaId),
    });
    setLoading(false);
    if (error) {
      const msg =
        error.code === "USER_ALREADY_EXISTS" || error.code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL"
          ? "An account with this email already exists"
          : error.message || "Registration failed, try again";
      toast.error(msg);
      return;
    }
    clearToken();
    toast.success(`Account created. Welcome to ${SITE_NAME}`);
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-6" noValidate>
      <div className="grid gap-2 rounded-lg border bg-muted/40 p-4">
        <Label>Profile photo</Label>
        <AvatarUpload value={form.image} onChange={(image) => set({ image })} onUploadingChange={setUploading} />
        <FieldError msg={errors.image} />
      </div>
      <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
        <div className="grid content-start gap-2">
          <Label htmlFor="name">Full name</Label>
          <Input id="name" autoComplete="name" value={form.name} onChange={(e) => set({ name: e.target.value })} />
          <FieldError msg={errors.name} />
        </div>
        <div className="grid content-start gap-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" autoComplete="email" value={form.email} onChange={(e) => set({ email: e.target.value })} />
          <FieldError msg={errors.email} />
        </div>
        <div className="grid content-start gap-2">
          <BloodGroupSelect value={form.bloodGroup} onChange={(bloodGroup) => set({ bloodGroup })} />
          <FieldError msg={errors.bloodGroup} />
        </div>
        <div className="hidden sm:block" />
        <LocationSelect
          districtId={form.districtId}
          upazilaId={form.upazilaId}
          onChange={(v) => set(v)}
          idPrefix="register"
        />
        {(errors.districtId || errors.upazilaId) && (
          <p className="-mt-2 text-sm text-destructive sm:col-span-2">{errors.districtId || errors.upazilaId}</p>
        )}
        <div className="grid content-start gap-2">
          <Label htmlFor="password">Password</Label>
          <PasswordInput id="password" autoComplete="new-password" value={form.password} onChange={(e) => set({ password: e.target.value })} />
          <FieldError msg={errors.password} />
          <p className="text-sm text-muted-foreground">At least 6 characters, with one uppercase and one lowercase letter.</p>
        </div>
        <div className="grid content-start gap-2">
          <Label htmlFor="confirmPassword">Confirm password</Label>
          <PasswordInput
            id="confirmPassword"
            autoComplete="new-password"
            value={form.confirmPassword}
            onChange={(e) => set({ confirmPassword: e.target.value })}
          />
          <FieldError msg={errors.confirmPassword} />
        </div>
      </div>
      <Button type="submit" size="lg" disabled={loading || uploading} className="w-full">
        {loading && <Loader2 className="animate-spin" />} Create account
      </Button>
    </form>
  );
}
