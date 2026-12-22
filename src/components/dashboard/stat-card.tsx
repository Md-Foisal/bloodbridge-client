"use client";

import { motion } from "motion/react";
import { Card, CardContent } from "@/components/ui/card";

interface Props {
  title: string;
  value: string;
  icon: React.ReactNode;
  hint?: string;
  index?: number;
}

export default function StatCard({ title, value, icon, hint, index = 0 }: Props) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.08, duration: 0.35 }}>
      <Card className="h-full">
        <CardContent className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-3xl font-semibold tabular-nums tracking-tight">{value}</p>
            {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
          </div>
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">{icon}</div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
