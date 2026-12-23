import type { Metadata } from "next";
import PendingRequests from "@/components/site/pending-requests";

export const metadata: Metadata = {
  title: "Donation Requests",
  description: "Patients who are waiting for a blood donor right now, with the hospital, date and blood group.",
};

// rendered per request: the list reads its filters from the address, and on a static page that would push
// the whole page (title included) to the browser, so nothing showed until the script had loaded
export const dynamic = "force-dynamic";

export default function DonationRequestsPage() {
  // the header and the list share one hook, so both live in the client component
  return <PendingRequests />;
}
