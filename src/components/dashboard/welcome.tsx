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
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0 : 0.35, ease: "easeOut" }}
      className="reveal mb-8 border-b pb-8"
    >
      <p className="eyebrow" suppressHydrationWarning>
        {greeting()} <span className="text-primary">/</span> <span className="capitalize">{user.role}</span>
      </p>
      <h1 className="heading-section mt-3">Welcome back, {user.name}</h1>
      <p className="mt-3 max-w-2xl text-[1.0625rem] leading-relaxed text-muted-foreground">{note}</p>
    </motion.section>
  );
}
