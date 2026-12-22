import type { Metadata } from "next";
import PageHeader from "@/components/dashboard/page-header";
import RequestList from "@/components/dashboard/request-list";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "All Blood Donation Requests" };

export default async function AllRequestsPage() {
  const user = await requireRole(["admin", "volunteer"], "/dashboard/all-blood-donation-request");
  const isAdmin = user.role === "admin";
  return (
    <>
      <PageHeader
        title="All blood donation requests"
        description={isAdmin ? "Manage every request on the platform." : "As a volunteer you can update the status of any request."}
      />
      <RequestList scope="all" mode={isAdmin ? "admin" : "volunteer"} />
    </>
  );
}
