"use client";

import { motion } from "motion/react";
import { useDashboardUser } from "./user-context";

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export default function Welcome({ note }: { note: string }) {
  const user = useDashboardUser();
  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="mb-8 rounded-2xl border bg-card p-6 sm:p-8"
    >
      <p className="text-sm text-muted-foreground" suppressHydrationWarning>
        {greeting()},
      </p>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">Welcome back, {user.name}</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">{note}</p>
    </motion.section>
  );
}
