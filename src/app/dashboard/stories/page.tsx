import type { Metadata } from "next";
import StoriesAdmin from "@/components/dashboard/stories-admin";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Stories" };

export default async function StoriesPage() {
  await requireRole(["admin"], "/dashboard/stories");
  return <StoriesAdmin />;
}
