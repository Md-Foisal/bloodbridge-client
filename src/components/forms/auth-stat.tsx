"use client";

import { usePublicStats } from "@/components/home/live-data";

// one real number beside the login and register forms: the donors registered so far.
// while it loads, when the api is down or when there are none, the place stays empty
export default function AuthStat() {
  const stats = usePublicStats();
  const donors = stats.data?.donors ?? 0;
  return (
    <div className="min-h-[6.75rem]">
      {donors > 0 && (
        <p>
          <span className="block text-[3.75rem] leading-none font-semibold tracking-tight tabular-nums">{donors.toLocaleString("en")}</span>
          <span className="mt-3 block text-lg text-muted-foreground">{donors === 1 ? "donor registered" : "donors registered"}</span>
        </p>
      )}
    </div>
  );
}
