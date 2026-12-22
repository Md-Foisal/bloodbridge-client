import type { Metadata } from "next";
import Article, { OnThisPage, type ArticleSection } from "@/components/site/article";
import PageIntro from "@/components/site/page-intro";
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy",
  description: `What ${SITE_NAME} keeps about you, who can see it, and how to have it removed.`,
};

const sections: ArticleSection[] = [
  {
    id: "what",
    title: "What we keep",
    body: (
      <ul>
        <li>Your account: name, email, photo, blood group, district and upazila, and the date you last gave blood if you add it.</li>
        <li>The donation requests you post, and the ones you confirm as a donor.</li>
        <li>Funds you give: your name, the amount, the date and the payment reference. Card and bank details go straight to the payment provider and never reach us.</li>
      </ul>
    ),
  },
  {
    id: "who-sees",
    title: "Who can see what",
    body: (
      <ul>
        <li>Open requests are public, so donors can find them: the patient&apos;s name, blood group, hospital, area and time.</li>
        <li>Donor search shows your name, photo, blood group and area, never your email.</li>
        <li>The full request details and the person who posted it are shown only to people who are logged in.</li>
        <li>Volunteers and admins can see accounts and requests to keep the platform safe.</li>
      </ul>
    ),
  },
  {
    id: "device",
    title: "On your device",
    body: (
      <ul>
        <li>A login cookie keeps you signed in.</li>
        <li>Your theme, and the last dashboard numbers so the page opens fast. These are cleared when you log out.</li>
        <li>&quot;Use my location&quot; asks your browser once and only works out the nearest district. Your position is not sent or saved.</li>
      </ul>
    ),
  },
  {
    id: "assistant",
    title: "The assistant",
    body: <p>Questions you ask the chat assistant are sent to answer them and are not saved with your account. Please don&apos;t include personal medical details.</p>,
  },
  {
    id: "remove",
    title: "Removing your data",
    body: (
      <p>
        You can edit your profile at any time. To delete your account and your requests, write to{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="font-medium text-foreground underline underline-offset-4">
          {CONTACT_EMAIL}
        </a>
        .
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <>
      <PageIntro eyebrow="Privacy" title="Your privacy" description="What we keep, who can see it, and how to have it removed. In plain words." />
      <Article sections={sections} updated="23 December 2026" aside={<OnThisPage sections={sections} />} />
    </>
  );
}
