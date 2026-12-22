"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ClipboardList,
  HandCoins,
  House,
  LayoutDashboard,
  ListChecks,
  LogOut,
  PlusCircle,
  UserRound,
  Users,
} from "lucide-react";
import Logo from "@/components/layout/logo";
import { useLogout } from "@/components/layout/user-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import type { Role } from "@/lib/constants";
import { initials } from "@/lib/format";
import { useDashboardUser } from "./user-context";

interface Item {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  roles?: Role[];
}

const main: Item[] = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/my-donation-requests", label: "My Donation Requests", icon: ClipboardList },
  { href: "/dashboard/create-donation-request", label: "Create Request", icon: PlusCircle },
  { href: "/dashboard/profile", label: "Profile", icon: UserRound },
];

const manage: Item[] = [
  { href: "/dashboard/all-users", label: "All Users", icon: Users, roles: ["admin"] },
  { href: "/dashboard/all-blood-donation-request", label: "All Blood Requests", icon: ListChecks, roles: ["admin", "volunteer"] },
];

const site: Item[] = [
  { href: "/funding", label: "Funding", icon: HandCoins },
  { href: "/", label: "Back to website", icon: House },
];

export default function DashboardSidebar() {
  const user = useDashboardUser();
  const pathname = usePathname();
  const logout = useLogout();
  const { setOpenMobile } = useSidebar();

  const isActive = (href: string) => (href === "/dashboard" ? pathname === href : pathname.startsWith(href));
  const manageItems = manage.filter((i) => !i.roles || i.roles.includes(user.role));

  const renderItems = (items: Item[]) =>
    items.map((item) => (
      <SidebarMenuItem key={item.href}>
        <SidebarMenuButton asChild isActive={isActive(item.href)} tooltip={item.label}>
          <Link href={item.href} onClick={() => setOpenMobile(false)}>
            <item.icon />
            <span>{item.label}</span>
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    ));

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-16 justify-center px-4">
        <Logo />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Dashboard</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>{renderItems(main)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        {manageItems.length > 0 && (
          <SidebarGroup>
            <SidebarGroupLabel>{user.role === "admin" ? "Admin" : "Volunteer"}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>{renderItems(manageItems)}</SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
        <SidebarGroup>
          <SidebarGroupLabel>Website</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>{renderItems(site)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <div className="flex items-center gap-3 rounded-lg p-2 group-data-[collapsible=icon]:p-0">
          <Avatar className="size-9">
            <AvatarImage src={user.image ?? undefined} alt={user.name} className="object-cover" />
            <AvatarFallback>{initials(user.name)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
            <p className="truncate text-sm font-medium">{user.name}</p>
            <p className="truncate text-xs capitalize text-muted-foreground">{user.role}</p>
          </div>
        </div>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={logout} tooltip="Logout">
              <LogOut />
              <span>Logout</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
