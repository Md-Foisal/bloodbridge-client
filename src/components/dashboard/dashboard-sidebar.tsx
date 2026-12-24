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
  Mail,
  PlusCircle,
  Quote,
  UserRound,
  Users,
} from "lucide-react";
import { LogoMark } from "@/components/layout/logo";
import ThemeToggle from "@/components/layout/theme-toggle";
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
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import type { Role } from "@/lib/constants";
import { initials } from "@/lib/format";
import { SITE_NAME } from "@/lib/site";
import { useNewMessageCount } from "@/hooks/use-messages";
import { badgeText } from "@/lib/messages";
import { useDashboardUser } from "./user-context";

interface Item {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  roles?: Role[];
  // a small count beside the label (new contact messages)
  badge?: "messages";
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
  { href: "/dashboard/messages", label: "Messages", icon: Mail, roles: ["admin"], badge: "messages" },
  { href: "/dashboard/stories", label: "Stories", icon: Quote, roles: ["admin"] },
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
  const newMessages = badgeText(useNewMessageCount(user.role === "admin").data);

  // the overview and the website link only match their exact path, the rest match their sub pages too
  const isActive = (href: string) => (href === "/dashboard" || href === "/" ? pathname === href : pathname.startsWith(href));
  const manageItems = manage.filter((i) => !i.roles || i.roles.includes(user.role));

  const renderItems = (items: Item[]) =>
    items.map((item) => (
      <SidebarMenuItem key={item.href}>
        <SidebarMenuButton
          asChild
          isActive={isActive(item.href)}
          tooltip={item.label}
          className="h-9 data-[active=true]:font-semibold data-[active=true]:[&>svg]:text-primary"
        >
          <Link href={item.href} aria-current={isActive(item.href) ? "page" : undefined} onClick={() => setOpenMobile(false)}>
            <item.icon aria-hidden />
            <span>{item.label}</span>
          </Link>
        </SidebarMenuButton>
        {item.badge === "messages" && newMessages && (
          <SidebarMenuBadge aria-label={`${newMessages} new messages`} className="rounded-full bg-muted tabular-nums">
            {newMessages}
          </SidebarMenuBadge>
        )}
      </SidebarMenuItem>
    ));

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-[4.25rem] justify-center border-b px-4 group-data-[collapsible=icon]:px-2">
        {/* same mark and name as the site navbar, only the mark stays when the sidebar is folded */}
        <Link
          href="/"
          aria-label={`${SITE_NAME} home`}
          className="flex items-center gap-2.5 text-[1.375rem] leading-none font-bold tracking-tight group-data-[collapsible=icon]:justify-center"
        >
          <LogoMark />
          <span className="group-data-[collapsible=icon]:hidden">{SITE_NAME}</span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="eyebrow text-[0.6875rem]">Dashboard</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>{renderItems(main)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        {manageItems.length > 0 && (
          <SidebarGroup>
            <SidebarGroupLabel className="eyebrow text-[0.6875rem]">{user.role === "admin" ? "Admin" : "Volunteer"}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>{renderItems(manageItems)}</SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
        <SidebarGroup>
          <SidebarGroupLabel className="eyebrow text-[0.6875rem]">Website</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>{renderItems(site)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t">
        <div className="flex items-center gap-3 p-2 group-data-[collapsible=icon]:flex-col group-data-[collapsible=icon]:p-0">
          <Avatar className="size-9 group-data-[collapsible=icon]:size-8">
            <AvatarImage src={user.image ?? undefined} alt={user.name} className="object-cover" />
            <AvatarFallback>{initials(user.name)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="truncate text-xs capitalize text-muted-foreground">{user.role}</p>
          </div>
          <ThemeToggle className="size-8 shrink-0" />
        </div>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={logout} tooltip="Log out" className="h-9">
              <LogOut aria-hidden />
              <span>Log out</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
