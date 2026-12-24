import { ownPhoto } from "./own-photo";
import type { Me } from "./types";

export interface StrengthStep {
  id: "photo" | "bloodGroup" | "location" | "lastDonation" | "availability";
  label: string;
  done: boolean;
  // where to fix it; the profile form lives on the same page
  href: string;
}

export interface ProfileStrength {
  percent: number;
  steps: StrengthStep[];
  next: StrengthStep | null;
}

export function profileStrength(me: Me): ProfileStrength {
  const steps: StrengthStep[] = [
    { id: "photo", label: "Add a profile photo", done: Boolean(ownPhoto(me.image)), href: "#profile-form" },
    { id: "bloodGroup", label: "Set your blood group", done: Boolean(me.bloodGroup), href: "#profile-form" },
    { id: "location", label: "Set your district and upazila", done: Boolean(me.districtId && me.upazilaId), href: "#profile-form" },
    { id: "lastDonation", label: "Add your last donation date", done: Boolean(me.lastDonatedAt), href: "#lastDonatedAt" },
    // the field exists once the server sends it; old accounts read as available
    { id: "availability", label: "Turn on 'Available to donate'", done: me.available !== false, href: "#availability" },
  ];
  const doneCount = steps.filter((s) => s.done).length;
  return { percent: Math.round((doneCount / steps.length) * 100), steps, next: steps.find((s) => !s.done) ?? null };
}
