"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { ClipboardList, HandCoins, House, LayoutDashboard, ListChecks, Mail, PlusCircle, Quote, Search, SearchCheck, UserRound, Users, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/components/ui/command";
import type { Role } from "@/lib/constants";
import { useDashboardUser } from "./user-context";

interface Entry {
  label: string;
  href: string;
  icon: LucideIcon;
  roles?: Role[];
  keywords?: string[];
}

const groups: { heading: string; items: Entry[] }[] = [
  {
    heading: "Actions",
    items: [
      {
        label: "Create donation request",
        href: "/dashboard/create-donation-request",
        icon: PlusCircle,
        keywords: ["new", "add", "blood"],
      },
    ],
  },
  {
    heading: "Dashboard",
    items: [
      {
        label: "Overview",
        href: "/dashboard",
        icon: LayoutDashboard,
        keywords: ["home", "stats"],
      },
      {
        label: "My donation requests",
        href: "/dashboard/my-donation-requests",
        icon: ClipboardList,
      },
      {
        label: "Profile",
        href: "/dashboard/profile",
        icon: UserRound,
        keywords: ["account", "settings"],
      },
      {
        label: "All users",
        href: "/dashboard/all-users",
        icon: Users,
        roles: ["admin"],
        keywords: ["block", "role"],
      },
      {
        label: "All blood requests",
        href: "/dashboard/all-blood-donation-request",
        icon: ListChecks,
        roles: ["admin", "volunteer"],
      },
      {
        label: "Messages",
        href: "/dashboard/messages",
        icon: Mail,
        roles: ["admin"],
        keywords: ["contact", "inbox"],
      },
      {
        label: "Stories",
        href: "/dashboard/stories",
        icon: Quote,
        roles: ["admin"],
        keywords: ["publish", "review", "home page"],
      },
    ],
  },
  {
    heading: "Website",
    items: [
      {
        label: "Donation requests",
        href: "/donation-requests",
        icon: ClipboardList,
        keywords: ["pending", "public"],
      },
      {
        label: "Search donors",
        href: "/search",
        icon: SearchCheck,
        keywords: ["find", "donor"],
      },
      {
        label: "Funding",
        href: "/funding",
        icon: HandCoins,
        keywords: ["fund", "donate money", "payment"],
      },
      { label: "Home page", href: "/", icon: House },
    ],
  },
];

const noop = () => () => {};
// macs show the command key, everything else shows ctrl
function useIsMac() {
  return useSyncExternalStore(
    noop,
    () => /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent),
    () => false,
  );
}

export default function CommandPalette() {
  const mac = useIsMac();
  const user = useDashboardUser();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function go(href: string) {
    setOpen(false);
    router.push(href);
  }

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        className="w-full justify-start gap-2 text-muted-foreground sm:w-64"
        onClick={() => setOpen(true)}
        aria-label="Jump to a page"
        aria-keyshortcuts="Meta+K Control+K"
      >
        <Search />
        <span className="flex-1 text-left">Jump to…</span>
        <kbd className="hidden rounded border px-1.5 font-sans text-xs sm:inline">
          {mac ? "⌘K" : "Ctrl K"}
        </kbd>
      </Button>
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Jump to"
        description="Find a page or an action"
      >
        <Command>
          <CommandInput placeholder="Type a page or an action…" />
          <CommandList>
            <CommandEmpty>Nothing matches that.</CommandEmpty>
            {groups.map((g) => {
              const items = g.items.filter(
                (i) => !i.roles || i.roles.includes(user.role),
              );
              if (!items.length) return null;
              return (
                <CommandGroup key={g.heading} heading={g.heading}>
                  {items.map((i) => (
                    <CommandItem
                      key={i.href}
                      value={i.label}
                      keywords={i.keywords}
                      onSelect={() => go(i.href)}
                    >
                      <i.icon />
                      {i.label}
                      {i.href === "/dashboard/create-donation-request" &&
                        user.status === "blocked" && (
                          <CommandShortcut>blocked</CommandShortcut>
                        )}
                    </CommandItem>
                  ))}
                </CommandGroup>
              );
            })}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}
