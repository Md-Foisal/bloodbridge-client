import type { Metadata } from "next";
import CreateRequest from "@/components/dashboard/create-request";
import PageHeader from "@/components/dashboard/page-header";

export const metadata: Metadata = { title: "Create Donation Request" };

export default async function CreateRequestPage({ searchParams }: { searchParams: Promise<{ from?: string }> }) {
  const { from } = await searchParams;
  return (
    <div className="max-w-4xl">
      <PageHeader title="Create a donation request" description="Donors near the hospital will see it on the public requests page." />
      <CreateRequest from={typeof from === "string" ? from : undefined} />
    </div>
  );
}
