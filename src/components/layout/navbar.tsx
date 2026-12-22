"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import Logo from "./logo";
import UserMenu, { useLogout } from "./user-menu";

export default function Navbar() {
  const { data: session, isPending } = useSession();
  const pathname = usePathname();
  const logout = useLogout();
  const user = session?.user;

  const links = user
    ? [
        { href: "/donation-requests", label: "Donation Requests" },
        { href: "/search", label: "Search Donors" },
        { href: "/funding", label: "Funding" },
      ]
    : [
        { href: "/donation-requests", label: "Donation Requests" },
        { href: "/search", label: "Search Donors" },
      ];

  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />
        <div className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                "rounded-md px-3 py-2 text-sm text-muted-foreground hover:text-foreground",
                pathname.startsWith(l.href) && "text-foreground font-medium",
              )}
            >
              {l.label}
            </Link>
          ))}
        </div>
        <div className="flex items-center gap-2">
          {isPending ? (
            <Skeleton className="size-9 rounded-full" />
          ) : user ? (
            <UserMenu name={user.name} email={user.email} image={user.image} />
          ) : (
            <Button asChild size="sm">
              <Link href="/login">Login</Link>
            </Button>
          )}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <SheetHeader>
                <SheetTitle>
                  <Logo />
                </SheetTitle>
              </SheetHeader>
              <div className="grid gap-1 px-4">
                {links.map((l) => (
                  <Link key={l.href} href={l.href} className="rounded-md px-3 py-2 hover:bg-muted">
                    {l.label}
                  </Link>
                ))}
                {user ? (
                  <>
                    <Link href="/dashboard" className="rounded-md px-3 py-2 hover:bg-muted">
                      Dashboard
                    </Link>
                    <button onClick={logout} className="rounded-md px-3 py-2 text-left hover:bg-muted">
                      Logout
                    </button>
                  </>
                ) : (
                  <Link href="/login" className="rounded-md px-3 py-2 hover:bg-muted">
                    Login
                  </Link>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
}
