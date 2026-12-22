"use client";

import { useBloodNeed } from "@/hooks/use-home-data";
import { useSession } from "@/lib/auth-client";
import { bloodNeed } from "@/lib/need";

// "Blood needed now": each group's level from open requests vs ready donors (the same rule as the stats band),
// who can give to it, a trend against yesterday and where its button goes. view is null until the server
// sends ready counts, so an older api never shows a wrong level
export function useNeedNow() {
  const need = useBloodNeed();
  const session = useSession();
  const rows = need.data;
  const ready = rows?.every((r) => typeof r.readyCount === "number");
  const view =
    rows && ready
      ? bloodNeed(
          rows.map((r) => ({
            bloodGroup: r.bloodGroup,
            open: r.openCount,
            ready: r.readyCount ?? 0,
            openAgo: r.openAgo,
            critical: r.criticalCount,
            urgent: r.urgentCount,
          })),
          Boolean(session.data?.user),
        )
      : null;
  return { ...need, view };
}
