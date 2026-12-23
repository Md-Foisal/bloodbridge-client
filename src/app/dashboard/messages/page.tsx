import type { Metadata } from "next";
import MessagesInbox from "@/components/dashboard/messages-inbox";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Messages" };

export default async function MessagesPage() {
  await requireRole(["admin"], "/dashboard/messages");
  return (
    <>
      <MessagesInbox title="Messages" />
    </>
  );
}
