import type { Metadata } from "next";
import PageHeader from "@/components/dashboard/page-header";
import ProfileView from "@/components/profile/profile-view";

export const metadata: Metadata = { title: "Profile" };

export default function ProfilePage() {
  return (
    <>
      <PageHeader title="My profile" description="Your donor card, your record, and the details requesters see." />
      <ProfileView />
    </>
  );
}
