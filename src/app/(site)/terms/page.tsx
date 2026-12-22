import type { Metadata } from "next";
import Article, { OnThisPage, type ArticleSection } from "@/components/site/article";
import PageIntro from "@/components/site/page-intro";
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms",
  description: `The few rules that keep ${SITE_NAME} useful and safe for everyone.`,
};

const sections: ArticleSection[] = [
  {
    id: "what-it-is",
    title: "What this service is",
    body: (
      <p>
        {SITE_NAME} helps people who need blood find donors, and helps donors find requests. It is not a hospital or a blood bank and does not give
        medical advice. Every donation happens at a hospital or blood bank, under their rules.
      </p>
    ),
  },
  {
    id: "your-part",
    title: "Your part",
    body: (
      <ul>
        <li>Post only real requests, with correct hospital, time and blood group details.</li>
        <li>Confirm a request only if you mean to go, and update it if your plans change.</li>
        <li>Never ask for or offer money for blood.</li>
        <li>Treat other people with respect. Accounts that break these rules can be blocked.</li>
      </ul>
    ),
  },
  {
    id: "no-guarantee",
    title: "No guarantee",
    body: (
      <p>
        We do our best to keep the service running and the information right, but we can&apos;t promise that a donor will be found in time. In an
        emergency, always contact the hospital or your local emergency number first.
      </p>
    ),
  },
  {
    id: "funds",
    title: "Funds",
    body: <p>Funds are a voluntary gift to keep the platform running. They are not a payment for blood and are not refunded once paid.</p>,
  },
  {
    id: "contact",
    title: "Questions",
    body: (
      <p>
        Write to{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="font-medium text-foreground underline underline-offset-4">
          {CONTACT_EMAIL}
        </a>
        . If these terms change, we update the date below.
      </p>
    ),
  },
];

export default function TermsPage() {
  return (
    <>
      <PageIntro eyebrow="Terms" title="Terms of use" description="A few simple rules that keep the platform useful and safe." />
      <Article sections={sections} updated="23 December 2026" aside={<OnThisPage sections={sections} />} />
    </>
  );
}
