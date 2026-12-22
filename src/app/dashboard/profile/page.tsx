import type { Metadata } from "next";
import ProfileView from "@/components/profile/profile-view";

export const metadata: Metadata = { title: "Profile" };

// no page title here: the profile opens with the person (cover, photo, name)
export default function ProfilePage() {
  return <ProfileView />;
}
