import type { Metadata } from "next";
import EditRequest from "@/components/dashboard/edit-request";
import PageHeader from "@/components/dashboard/page-header";

export const metadata: Metadata = { title: "Edit Donation Request" };

export default async function EditRequestPage({ params }: PageProps<"/dashboard/donation-requests/[id]/edit">) {
  const { id } = await params;
  return (
    <div className="max-w-4xl">
      <PageHeader title="Edit donation request" description="Change the details and save." />
      <EditRequest id={id} />
    </div>
  );
}
