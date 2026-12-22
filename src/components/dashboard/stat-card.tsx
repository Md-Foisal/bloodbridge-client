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
      <div className="flex h-full flex-col rounded-xl border bg-card p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <p className="eyebrow text-[0.75rem]">{title}</p>
          <div aria-hidden className="-mt-1 -mr-1 flex size-9 shrink-0 items-center justify-center rounded-lg border text-muted-foreground [&_svg]:size-[1.125rem]">
            {icon}
          </div>
        </div>
        <p className="mt-4 text-[2.125rem] leading-none font-semibold tracking-tight tabular-nums">{value}</p>
        {hint && <p className="mt-2.5 text-sm leading-snug text-muted-foreground">{hint}</p>}
      </div>
    </motion.div>
  );
}
