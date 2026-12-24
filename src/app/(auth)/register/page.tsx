import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthCard from "@/components/forms/auth-card";
import RegisterForm from "@/components/forms/register-form";
import SocialButtons from "@/components/forms/social-buttons";
import { bloodGroupParam } from "@/lib/blood-group-param";
import { getServerSession } from "@/lib/session";
import { enabledSocial } from "@/lib/social";

export const metadata: Metadata = { title: "Register" };

// "I'm B−, I can help" on the home page and the quiz link here with ?bloodGroup=B- so the group is already picked
export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ bloodGroup?: string | string[] }> }) {
  if (await getServerSession()) redirect("/dashboard");
  const bloodGroup = bloodGroupParam((await searchParams).bloodGroup);
  return (
    <AuthCard
      wide
      title="Join as a donor"
      description="Your details help patients in your area find you when they need blood."
      footer={{ text: "Already have an account?", href: "/login", link: "Log in" }}
    >
      <SocialButtons providers={enabledSocial()} />
      <RegisterForm initialBloodGroup={bloodGroup} />
    </AuthCard>
  );
}
