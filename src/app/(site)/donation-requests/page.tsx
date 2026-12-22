import type { Metadata } from "next";
import PendingRequests from "@/components/site/pending-requests";

export const metadata: Metadata = {
  title: "Donation Requests",
  description: "Patients who are waiting for a blood donor right now, with the hospital, date and blood group.",
};

export default function DonationRequestsPage() {
  // the header and the list share one hook, so both live in the client component
  return <PendingRequests />;
}
