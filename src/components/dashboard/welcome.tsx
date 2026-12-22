"use client";

import { motion, useReducedMotion } from "motion/react";
import { useDashboardUser } from "./user-context";

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export default function Welcome({ note }: { note: string }) {
  const user = useDashboardUser();
  const reduce = useReducedMotion();
  return (
    <motion.section
      // no fade in: the greeting is in the first paint, even before the page's script has run
      initial={false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0 : 0.35, ease: "easeOut" }}
      className="reveal mb-6 border-b pb-6"
    >
      <p className="eyebrow text-[0.75rem]" suppressHydrationWarning>
        {greeting()} <span className="text-primary">/</span> <span className="capitalize">{user.role}</span>
      </p>
      <h1 className="heading-section mt-2">Welcome back, {user.name}</h1>
      <p className="mt-2 max-w-2xl leading-normal text-muted-foreground">{note}</p>
    </motion.section>
  );
}
