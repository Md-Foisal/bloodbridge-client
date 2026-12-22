import type { Metadata } from "next";
import Link from "next/link";
import Article, { type ArticleSection } from "@/components/site/article";
import PageIntro from "@/components/site/page-intro";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: `Why ${SITE_NAME} exists and how it connects people who need blood with donors nearby.`,
};

const sections: ArticleSection[] = [
  {
    id: "why",
    title: "Why we built it",
    body: (
      <p>
        When someone needs blood, families often spend hours calling friends and posting in groups. {SITE_NAME} puts that search in one place: a
        request goes up with the hospital, the blood group and the time, and donors nearby can see it and say yes.
      </p>
    ),
  },
  {
    id: "how",
    title: "How it works",
    body: (
      <ul>
        <li>Anyone who needs blood posts a request with the hospital, the date and the blood group.</li>
        <li>Donors find open requests near them, or families search donors by group and area.</li>
        <li>A donor confirms, and the request moves to in progress until the donation is done.</li>
        <li>Volunteers keep an eye on every request so urgent ones are not missed.</li>
      </ul>
    ),
  },
  {
    id: "free",
    title: "Free to use",
    body: (
      <p>
        Asking for blood and giving blood never cost anything here. Running costs are covered by people who choose to{" "}
        <Link href="/funding" className="font-medium text-foreground underline underline-offset-4">
          fund the platform
        </Link>
        .
      </p>
    ),
  },
  {
    id: "safety",
    title: "Your safety first",
    body: (
      <p>
        {SITE_NAME} connects people. The donation itself always happens at a hospital or blood bank, where trained staff check every donor. Read{" "}
        <Link href="/eligibility" className="font-medium text-foreground underline underline-offset-4">
          who can give blood
        </Link>{" "}
        before your first donation.
      </p>
    ),
  },
];

export default function AboutPage() {
  return (
    <>
      <PageIntro eyebrow="About" title={`About ${SITE_NAME}`} description="One place to ask for blood and to give it, close to where it is needed." />
      <Article sections={sections} />
    </>
  );
}
