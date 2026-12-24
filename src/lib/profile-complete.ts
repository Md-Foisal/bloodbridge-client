import { BLOOD_GROUPS } from "./constants";

// a profile is complete when it has what a donor search needs: the group and the place.
// email sign-ups always have these, a google or facebook sign-up fills them in at /complete-profile
export function isProfileComplete(u: { bloodGroup?: string | null; districtId?: string | null; upazilaId?: string | null } | null | undefined) {
  return Boolean(u && BLOOD_GROUPS.includes(u.bloodGroup as (typeof BLOOD_GROUPS)[number]) && u.districtId && u.upazilaId);
}

export const COMPLETE_PROFILE = "/complete-profile";
