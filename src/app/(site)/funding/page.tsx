import type { Metadata } from "next";
import { Suspense } from "react";
import FundingView from "@/components/site/funding-view";
import PageIntro from "@/components/site/page-intro";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Funding" };

export default async function FundingPage() {
  await requireUser("/funding");
  return (
    <>
      <PageIntro
        eyebrow="Funding"
        title="Support the people who keep blood moving"
        description="Every taka goes to running the platform: SMS alerts to donors, hospital outreach and keeping the service free."
      />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <Suspense>
          <FundingView />
        </Suspense>
      </div>
    </>
  );
}
