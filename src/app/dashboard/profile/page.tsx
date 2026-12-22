import type { Metadata } from "next";
import PageHeader from "@/components/dashboard/page-header";
import ProfileForm from "@/components/dashboard/profile-form";

export const metadata: Metadata = { title: "Profile" };

export default function ProfilePage() {
  return (
    <>
      <PageHeader title="My profile" description="Click Edit to change your details. Your email can't be changed." />
      <ProfileForm />
    </>
  );
}
