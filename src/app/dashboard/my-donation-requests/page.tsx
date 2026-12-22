import type { Metadata } from "next";
import PageHeader from "@/components/dashboard/page-header";
import RequestList from "@/components/dashboard/request-list";

export const metadata: Metadata = { title: "My Donation Requests" };

export default function MyRequestsPage() {
  return (
    <>
      <PageHeader title="My donation requests" description="Every blood request you created, newest first." />
      <RequestList scope="mine" mode="owner" />
    </>
  );
}
