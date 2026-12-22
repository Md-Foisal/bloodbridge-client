"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import NotificationBell from "@/components/shared/notification-bell";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import Logo from "./logo";
import ThemeToggle from "./theme-toggle";
import UserMenu, { useLogout } from "./user-menu";

const sheetLink = "rounded-md px-3 py-2.5 text-left text-base font-medium hover:bg-muted";

export default function Navbar() {
  const { data: session, isPending } = useSession();
  const pathname = usePathname();
  const logout = useLogout();
  const user = session?.user;

  // logged in users get Funding, visitors get Search Donors
  const links = user
    ? [
        { href: "/donation-requests", label: "Donation Requests" },
        { href: "/funding", label: "Funding" },
      ]
    : [
        { href: "/donation-requests", label: "Donation Requests" },
        { href: "/search", label: "Search Donors" },
      ];

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
      <div className="wrap flex h-[4.25rem] items-center gap-4">
        <Logo />
        <nav aria-label="Main" className="ml-auto hidden items-center gap-7 md:flex">
          {links.map((l) => {
            const active = pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "py-2 text-[0.9375rem] font-medium underline-offset-[6px] hover:underline",
                  active && "underline decoration-primary decoration-2",
                )}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-2 md:ml-3">
          <ThemeToggle />
          {isPending ? (
            <Skeleton className="size-10 rounded-full" />
          ) : user ? (
            <>
              <NotificationBell />
              <UserMenu name={user.name} email={user.email} image={user.image} />
            </>
          ) : (
            <Button asChild variant="outline" className="hidden sm:inline-flex">
              <Link href="/login">Log in</Link>
            </Button>
          )}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <SheetHeader>
                <SheetTitle asChild>
                  <div>
                    <Logo />
                  </div>
                </SheetTitle>
              </SheetHeader>
              <nav aria-label="Mobile" className="grid gap-1 px-3">
                {links.map((l) => (
                  <SheetClose asChild key={l.href}>
                    <Link href={l.href} className={sheetLink}>
                      {l.label}
                    </Link>
                  </SheetClose>
                ))}
                {user ? (
                  <>
                    <SheetClose asChild>
                      <Link href="/dashboard" className={sheetLink}>
                        Dashboard
                      </Link>
                    </SheetClose>
                    <button onClick={logout} className={sheetLink}>
                      Log out
                    </button>
                  </>
                ) : (
                  <SheetClose asChild>
                    <Link href="/login" className={sheetLink}>
                      Log in
                    </Link>
                  </SheetClose>
                )}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
