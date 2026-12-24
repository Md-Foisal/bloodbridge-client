import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import AuthCard from "@/components/forms/auth-card";
import LoginForm from "@/components/forms/login-form";
import SocialButtons from "@/components/forms/social-buttons";
import { getServerSession } from "@/lib/session";
import { safeRedirect } from "@/lib/safe-redirect";
import { enabledSocial } from "@/lib/social";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ redirect?: string; social?: string }> }) {
  if (await getServerSession()) redirect("/dashboard");
  const q = await searchParams;
  return (
    <AuthCard
      title="Welcome back"
      description="Log in to manage your donation requests and see who needs blood near you."
      footer={{ text: "New here?", href: "/register", link: "Create an account" }}
    >
      <SocialButtons providers={enabledSocial()} next={safeRedirect(q.redirect ?? null)} failed={q.social === "failed"} />
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthCard>
  );
}
