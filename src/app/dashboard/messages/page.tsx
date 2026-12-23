import type { Metadata } from "next";
import MessagesInbox from "@/components/dashboard/messages-inbox";
import PageHeader from "@/components/dashboard/page-header";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Messages" };

export default async function MessagesPage() {
  await requireRole(["admin"], "/dashboard/messages");
  return (
    <>
      <PageHeader title="Messages" description="What people sent from the contact form. Reply by email, then mark it handled." />
      <MessagesInbox />
    </>
  );
}
