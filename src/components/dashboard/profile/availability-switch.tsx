"use client";

import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useSetAvailable } from "@/hooks/use-profile-data";
import type { Me } from "@/lib/types";
import { cn } from "@/lib/utils";

// saved at once; it is not part of the profile form
export default function AvailabilitySwitch({ me, className }: { me: Me; className?: string }) {
  const set = useSetAvailable();
  const on = me.available !== false;
  return (
    <div id="availability" className={cn("flex items-start justify-between gap-4", className)}>
      <div className="min-w-0">
        <Label htmlFor="available-switch">Available to donate</Label>
        <p className="mt-1 text-sm text-muted-foreground">
          {on ? "You show up in donor search." : "You show up last in donor search, marked not available right now."}
        </p>
      </div>
      <Switch id="available-switch" checked={on} disabled={set.isPending} onCheckedChange={(v) => set.mutate(v)} />
    </div>
  );
}
