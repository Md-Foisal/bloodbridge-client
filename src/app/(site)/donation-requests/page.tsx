import type { Metadata } from "next";
import PageIntro from "@/components/site/page-intro";
import PendingRequests from "@/components/site/pending-requests";

export const metadata: Metadata = {
  title: "Donation Requests",
  description: "Patients across Bangladesh who are waiting for a blood donor right now.",
};

export default function DonationRequestsPage() {
  return (
    <>
      <PageIntro
        eyebrow="Pending requests"
        title="Someone near you needs blood"
        description="These patients are still waiting for a donor. Open a request to see the hospital and the details, then confirm if you can give."
      />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <PendingRequests />
      </div>
    </>
  );
}
