"use client";

import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useSetEmailNearby } from "@/hooks/use-profile-data";
import type { Me } from "@/lib/types";
import { cn } from "@/lib/utils";

// saved at once; it is not part of the profile form
export default function EmailNearbySwitch({ me, className }: { me: Me; className?: string }) {
  const set = useSetEmailNearby();
  const on = me.emailNearby !== false;
  return (
    <div id="email-nearby" className={cn("flex items-start justify-between gap-4", className)}>
      <div className="min-w-0">
        <Label htmlFor="email-nearby-switch">Email me about nearby requests</Label>
        <p className="mt-1 text-sm text-muted-foreground">
          {on ? "A short email when a patient near you needs your blood group." : "You won't get emails about new requests."}
        </p>
      </div>
      <Switch id="email-nearby-switch" checked={on} disabled={set.isPending} onCheckedChange={(v) => set.mutate(v)} />
    </div>
  );
}
