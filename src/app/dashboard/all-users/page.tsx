import type { Metadata } from "next";
import UsersTable from "@/components/dashboard/users-table";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "All Users" };

export default async function AllUsersPage() {
  await requireRole(["admin"], "/dashboard/all-users");
  return (
    <>
      <UsersTable title="All users" />
    </>
  );
}
