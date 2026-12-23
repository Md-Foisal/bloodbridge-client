import type { Metadata } from "next";
import RequestList from "@/components/dashboard/request-list";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "All Blood Donation Requests" };

export default async function AllRequestsPage() {
  const user = await requireRole(["admin", "volunteer"], "/dashboard/all-blood-donation-request");
  const isAdmin = user.role === "admin";
  return (
    <>
      <RequestList scope="all" mode={isAdmin ? "admin" : "volunteer"} title="All blood donation requests" />
    </>
  );
}
