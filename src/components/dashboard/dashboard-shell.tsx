"use client";

import { TriangleAlert } from "lucide-react";
import Logo from "@/components/layout/logo";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import DashboardSidebar from "./dashboard-sidebar";
import { DashboardUserProvider, type DashboardUser } from "./user-context";

export default function DashboardShell({ user, children }: { user: DashboardUser; children: React.ReactNode }) {
  return (
    <DashboardUserProvider user={user}>
      <SidebarProvider>
        <DashboardSidebar />
        <SidebarInset className="min-w-0">
          {/* phones only: a button to open the sidebar, the dashboard has no top navbar */}
          <div className="flex h-14 items-center gap-3 border-b px-4 md:hidden">
            <SidebarTrigger />
            <Logo />
          </div>
          <div className="hidden px-6 pt-4 md:block">
            <SidebarTrigger className="-ml-2" />
          </div>
          <div className="w-full flex-1 px-4 py-6 sm:px-6 lg:px-8">
            {user.status === "blocked" && (
              <div className="mb-6 flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm">
                <TriangleAlert className="mt-0.5 size-4 shrink-0 text-destructive" />
                <p>
                  Your account is blocked by an admin. You can still see your data, but you can&apos;t create donation requests until
                  it&apos;s unblocked.
                </p>
              </div>
            )}
            {children}
          </div>
        </SidebarInset>
      </SidebarProvider>
    </DashboardUserProvider>
  );
}
