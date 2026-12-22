"use client";

import { motion, useReducedMotion } from "motion/react";

interface Props {
  title: string;
  value: string;
  icon: React.ReactNode;
  hint?: string;
  index?: number;
}

// one number with its label, same look as the numbers under the home page hero
export default function StatCard({ title, value, icon, hint, index = 0 }: Props) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className="reveal h-full"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: reduce ? 0 : index * 0.08, duration: reduce ? 0 : 0.35, ease: "easeOut" }}
    >
      <div className="flex h-full items-start justify-between gap-4 rounded-xl border bg-card p-6">
        <div>
          <p className="eyebrow">{title}</p>
          <p className="mt-3 text-4xl leading-none font-semibold tracking-tight">{value}</p>
          {hint && <p className="mt-2 text-sm text-muted-foreground">{hint}</p>}
        </div>
        <div aria-hidden className="flex size-11 shrink-0 items-center justify-center rounded-full border text-muted-foreground">
          {icon}
        </div>
      </div>
    </motion.div>
  );
}
