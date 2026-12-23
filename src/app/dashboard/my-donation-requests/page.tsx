import type { Metadata } from "next";
import RequestList from "@/components/dashboard/request-list";

export const metadata: Metadata = { title: "My Donation Requests" };

export default function MyRequestsPage() {
  return (
    <>
      <RequestList scope="mine" mode="owner" title="My donation requests" />
    </>
  );
}
