"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/hooks/use-current-user";

// the last word above the footer on the site pages: one red button, one calm one.
// someone logged in is past joining, so they get "Post a request" instead. not on the log in / register pages
const HIDE_ON = ["/login", "/register"];

export default function ClosingCall() {
  const path = usePathname();
  const { isLoggedIn } = useCurrentUser();
  if (HIDE_ON.some((p) => path.startsWith(p))) return null;
  return (
    <section aria-labelledby="closing-call-title" className="border-t">
      <div className="wrap flex flex-col gap-6 py-12 sm:py-14 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
        <div className="max-w-xl">
          <h2 id="closing-call-title" className="text-2xl leading-tight font-semibold text-balance sm:text-[1.75rem]">
            {isLoggedIn ? "Post a request" : "Join as a donor"}
          </h2>
          <p className="mt-2 text-muted-foreground">
            {isLoggedIn
              ? "Need blood for someone? A request reaches donors of the right group near the hospital."
              : "Register once, and we show you requests near you that match your blood group."}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {isLoggedIn ? (
            <Button asChild size="lg">
              <Link href="/dashboard/create-donation-request">Post a request</Link>
            </Button>
          ) : (
            <Button asChild size="lg">
              <Link href="/register">Join as a donor</Link>
            </Button>
          )}
          <Button asChild size="lg" variant="outline">
            <Link href="/search">
              Find blood
              <ArrowRight aria-hidden />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
