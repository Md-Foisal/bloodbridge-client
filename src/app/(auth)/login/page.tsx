import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import AuthCard from "@/components/forms/auth-card";
import LoginForm from "@/components/forms/login-form";
import { getServerSession } from "@/lib/session";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage() {
  if (await getServerSession()) redirect("/dashboard");
  return (
    <AuthCard
      title="Welcome back"
      description="Log in to manage your donation requests and see who needs blood near you."
      footer={{ text: "New here?", href: "/register", link: "Create an account" }}
    >
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthCard>
  );
}
