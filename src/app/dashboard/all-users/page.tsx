import type { Metadata } from "next";
import PageHeader from "@/components/dashboard/page-header";
import UsersTable from "@/components/dashboard/users-table";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "All Users" };

export default async function AllUsersPage() {
  await requireRole(["admin"], "/dashboard/all-users");
  return (
    <>
      <PageHeader title="All users" description="Block or unblock accounts and give volunteer or admin roles." />
      <UsersTable />
    </>
  );
}
