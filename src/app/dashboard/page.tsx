import type { Metadata } from "next";
import DashboardHome from "@/components/dashboard/dashboard-home";

import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = { title: { absolute: `Overview | ${SITE_NAME} Dashboard` } };

export default function DashboardPage() {
  return <DashboardHome />;
}
