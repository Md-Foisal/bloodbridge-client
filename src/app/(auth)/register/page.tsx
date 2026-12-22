import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthCard from "@/components/forms/auth-card";
import RegisterForm from "@/components/forms/register-form";
import { BLOOD_GROUPS } from "@/lib/constants";
import { getServerSession } from "@/lib/session";

export const metadata: Metadata = { title: "Register" };

// "I'm B−, I can help" on the home page links here with ?bloodGroup=B- so the group is already picked
export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ bloodGroup?: string | string[] }> }) {
  if (await getServerSession()) redirect("/dashboard");
  const asked = (await searchParams).bloodGroup;
  const bloodGroup = typeof asked === "string" && (BLOOD_GROUPS as readonly string[]).includes(asked) ? asked : "";
  return (
    <AuthCard
      wide
      title="Join as a donor"
      description="Your details help patients in your area find you when they need blood."
      footer={{ text: "Already have an account?", href: "/login", link: "Log in" }}
    >
      <RegisterForm initialBloodGroup={bloodGroup} />
    </AuthCard>
  );
}
