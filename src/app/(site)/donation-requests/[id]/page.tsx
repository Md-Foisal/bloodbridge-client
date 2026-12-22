import type { Metadata } from "next";
import RequestDetails from "@/components/site/request-details";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Donation Request" };

export default async function RequestDetailsPage({ params }: PageProps<"/donation-requests/[id]">) {
  const { id } = await params;
  // private page: checked on the server, so a reload keeps a logged in user here
  const user = await requireUser(`/donation-requests/${id}`);
  return (
    <div className="wrap py-10 md:py-14">
      <RequestDetails id={id} viewer={{ id: user.id, name: user.name, email: user.email, status: user.status ?? "active" }} />
    </div>
  );
}
