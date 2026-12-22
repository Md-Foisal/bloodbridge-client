import type { Metadata } from "next";
import PageIntro from "@/components/site/page-intro";
import PendingRequests from "@/components/site/pending-requests";

export const metadata: Metadata = {
  title: "Donation Requests",
  description: "Patients who are waiting for a blood donor right now, with the hospital, date and blood group.",
};

export default function DonationRequestsPage() {
  return (
    <>
      <PageIntro
        eyebrow="Pending requests"
        title="Someone near you needs blood"
        description="These patients are still waiting for a donor. Open a request to see the hospital and the details, then confirm if you can give."
      />
      <div className="wrap py-10 md:py-14">
        <PendingRequests />
      </div>
    </>
  );
}
