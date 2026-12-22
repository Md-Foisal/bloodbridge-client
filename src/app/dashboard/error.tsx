"use client";

import { Button } from "@/components/ui/button";

export default function DashboardError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed px-6 py-16 text-center">
      <p className="font-medium">This part of the dashboard failed to load</p>
      <p className="text-sm text-muted-foreground">Please try again in a moment.</p>
      <Button size="sm" onClick={reset}>
        Try again
      </Button>
    </div>
  );
}
