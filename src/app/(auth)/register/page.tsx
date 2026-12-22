import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthCard from "@/components/forms/auth-card";
import RegisterForm from "@/components/forms/register-form";
import { getServerSession } from "@/lib/session";

export const metadata: Metadata = { title: "Register" };

export default async function RegisterPage() {
  if (await getServerSession()) redirect("/dashboard");
  return (
    <AuthCard
      wide
      title="Join as a donor"
      description="Your details help patients in your area find you when they need blood."
      footer={{ text: "Already have an account?", href: "/login", link: "Log in" }}
    >
      <RegisterForm />
    </AuthCard>
  );
}
