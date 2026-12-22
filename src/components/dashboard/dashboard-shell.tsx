"use client";

import { TriangleAlert } from "lucide-react";
import Logo from "@/components/layout/logo";
import NotificationBell from "@/components/shared/notification-bell";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import CommandPalette from "./command-palette";
import DashboardSidebar from "./dashboard-sidebar";
import { DashboardUserProvider, type DashboardUser } from "./user-context";

export default function DashboardShell({ user, children }: { user: DashboardUser; children: React.ReactNode }) {
  return (
    <DashboardUserProvider user={user}>
      <SidebarProvider>
        <DashboardSidebar />
        <SidebarInset className="min-w-0">
          {/* phones only: a button to open the sidebar, the dashboard has no top navbar */}
          <div className="sticky top-0 z-30 flex h-[4.25rem] items-center gap-3 border-b bg-background/95 px-4 backdrop-blur md:hidden">
            <SidebarTrigger aria-label="Open menu" />
            <Logo />
            <NotificationBell className="ml-auto" />
          </div>
          <div className="hidden h-[4.25rem] items-center gap-3 border-b px-6 md:flex lg:px-8">
            <SidebarTrigger className="-ml-2" aria-label="Fold or open the sidebar" />
            <div className="ml-auto flex items-center gap-2">
              <CommandPalette />
              <NotificationBell />
            </div>
          </div>
          <div className="w-full flex-1 px-4 py-8 sm:px-6 lg:px-8">
            {user.status === "blocked" && (
              <div role="alert" className="mb-8 flex items-start gap-3 rounded-xl border border-destructive/40 bg-destructive/10 p-4">
                <TriangleAlert className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden />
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
