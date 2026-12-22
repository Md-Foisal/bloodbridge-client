import type { Metadata } from "next";
import DashboardShell from "@/components/dashboard/dashboard-shell";
import { requireUser } from "@/lib/session";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = { title: { default: "Dashboard", template: `%s | ${SITE_NAME} Dashboard` } };

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("/dashboard");
  return (
    <DashboardShell
      user={{
        id: user.id,
        name: user.name,
        email: user.email,
        image: user.image ?? null,
        role: user.role ?? "donor",
        status: user.status ?? "active",
      }}
    >
      {children}
    </DashboardShell>
  );
}
