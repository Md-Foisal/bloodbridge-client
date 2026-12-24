import type { Metadata } from "next";
import ProfileView from "@/components/profile/profile-view";
import { serverGet } from "@/lib/server-api";
import type { Me, MyDonation } from "@/lib/types";

export const metadata: Metadata = { title: "Profile" };

// no page title here: the profile opens with the person (cover, photo, name).
// both reads happen on the server so the profile is in the html; if either fails the browser loads it
export default async function ProfilePage() {
  const [me, donations] = await Promise.all([serverGet<Me>("/users/me"), serverGet<MyDonation[]>("/users/me/donations")]);
  return <ProfileView initial={{ me, donations }} />;
}
