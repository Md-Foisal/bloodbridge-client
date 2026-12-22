"use client";

import { useDashboardUser } from "./user-context";

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

// plain markup with no entrance: the server sends it and it is on screen before any script runs
export default function Welcome({ note }: { note: string }) {
  const user = useDashboardUser();
  return (
    <section className="mb-6 border-b pb-6">
      <p className="eyebrow text-[0.75rem]" suppressHydrationWarning>
        {greeting()} <span className="text-primary">/</span> <span className="capitalize">{user.role}</span>
      </p>
      <h1 className="heading-section mt-2">Welcome back, {user.name}</h1>
      <p className="mt-2 max-w-2xl leading-normal text-muted-foreground">{note}</p>
    </section>
  );
}
