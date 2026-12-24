import type { Metadata } from "next";
import RequestDetails from "@/components/site/request-details";
import { serverGet } from "@/lib/server-api";
import { requireUser } from "@/lib/session";
import type { DonationRequest } from "@/lib/types";

export const metadata: Metadata = { title: "Donation Request" };

export default async function RequestDetailsPage({ params }: PageProps<"/donation-requests/[id]">) {
  const { id } = await params;
  // private page: checked on the server, so a reload keeps a logged in user here. the request comes with
  // the page, so the title shows before the scripts load. both at once, to send the page sooner
  const [user, initial] = await Promise.all([
    requireUser(`/donation-requests/${id}`),
    serverGet<DonationRequest>(`/requests/${encodeURIComponent(id)}`),
  ]);
  return (
    <div className="wrap py-10 md:py-14">
      <RequestDetails id={id} initial={initial ?? undefined} viewer={{ id: user.id, name: user.name, email: user.email, status: user.status ?? "active", role: user.role }} />
    </div>
  );
}
