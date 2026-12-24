import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthCard from "@/components/forms/auth-card";
import CompleteProfileForm from "@/components/forms/complete-profile-form";
import { isProfileComplete } from "@/lib/profile-complete";
import { safeRedirect } from "@/lib/safe-redirect";
import { getServerSession } from "@/lib/session";

export const metadata: Metadata = { title: "Complete your profile", robots: { index: false } };

// the one step after a first google or facebook sign in. nothing else opens until it is done
export default async function CompleteProfilePage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = safeRedirect((await searchParams).next);
  const session = await getServerSession();
  if (!session) redirect(`/login?redirect=${encodeURIComponent(next)}`);
  const user = session.user as typeof session.user & { bloodGroup?: string; districtId?: string; upazilaId?: string };
  if (isProfileComplete(user)) redirect(next);
  return (
    <AuthCard
      wide
      title="Complete your profile"
      description="One last step. Your blood group and area let patients nearby find you."
    >
      <CompleteProfileForm initial={{ name: user.name ?? "", image: user.image ?? "" }} next={next} />
    </AuthCard>
  );
}
