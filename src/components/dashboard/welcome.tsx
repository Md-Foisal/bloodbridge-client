"use client";

import Link from "next/link";
import { useAwaitingMe } from "@/hooks/use-header-counts";
import { confirmLine } from "@/lib/header-chips";
import { useDashboardUser } from "./user-context";

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

// plain markup with no entrance: the server sends it and it is on screen before any script runs.
// under the name, one line of real news: my requests a donor is on that I still have to close (done or cancel).
// the note shows only if that count can't be read
export default function Welcome({ note }: { note: string }) {
  const user = useDashboardUser();
  const awaiting = useAwaitingMe();
  return (
    <section className="mb-6">
      <p className="eyebrow text-[0.75rem]" suppressHydrationWarning>
        {greeting()} <span className="text-primary">/</span> <span className="capitalize">{user.role}</span>
      </p>
      <h1 className="heading-section mt-2">Welcome back, {user.name}</h1>
      <p className="mt-2 min-h-6 max-w-2xl leading-normal text-muted-foreground" aria-live="polite" data-welcome-news>
        {awaiting.isError ? (
          note
        ) : awaiting.data === undefined ? null : awaiting.data > 0 ? (
          <Link href="/dashboard/my-donation-requests" className="font-medium text-foreground underline underline-offset-4 hover:no-underline">
            {confirmLine(awaiting.data)}
          </Link>
        ) : (
          confirmLine(0)
        )}
      </p>
    </section>
  );
}
