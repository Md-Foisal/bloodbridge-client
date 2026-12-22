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
        description="Funds pay for hosting and upkeep, so the platform stays free for every patient and donor. Every gift is listed below."
      />
      <div className="wrap py-10 md:py-14">
        <Suspense>
          <FundingView />
        </Suspense>
      </div>
    </>
  );
}
