import type { Metadata } from "next";
import Link from "next/link";
import Article, { OnThisPage, type ArticleSection } from "@/components/site/article";
import PageIntro from "@/components/site/page-intro";
import { Button } from "@/components/ui/button";
import { DONATION_GAP_DAYS } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Who Can Give Blood?",
  description: "A short guide to who can donate blood, how often, and what to do before and after giving.",
};

const sections: ArticleSection[] = [
  {
    id: "basics",
    title: "The basics",
    body: (
      <>
        <p>Most healthy adults can give blood. Blood banks usually ask that you:</p>
        <ul>
          <li>are <strong>18 to 65</strong> years old,</li>
          <li>weigh at least <strong>50 kg</strong>,</li>
          <li>feel well on the day, with no fever, cold or infection,</li>
          <li>have enough iron in your blood. The staff check this with a quick finger-prick test.</li>
        </ul>
      </>
    ),
  },
  {
    id: "how-often",
    title: "How often you can give",
    body: (
      <p>
        Wait at least <strong>{DONATION_GAP_DAYS} days</strong> between whole blood donations, so your body can rebuild its red cells. Your
        dashboard counts the days for you and shows when you can give again.
      </p>
    ),
  },
  {
    id: "wait",
    title: "When to wait",
    body: (
      <ul>
        <li>For 6 months after a new tattoo or piercing.</li>
        <li>Until you are fully well after an illness, and for a while after some medicines, like antibiotics.</li>
        <li>During pregnancy, and for some months after giving birth.</li>
        <li>After recent surgery, or travel to an area with malaria. Ask the blood bank how long.</li>
      </ul>
    ),
  },
  {
    id: "before",
    title: "Before you give",
    body: (
      <ul>
        <li>Sleep well the night before.</li>
        <li>Eat a normal meal and drink plenty of water.</li>
        <li>Bring an ID and tell the staff about any medicine you take.</li>
      </ul>
    ),
  },
  {
    id: "after",
    title: "After you give",
    body: (
      <ul>
        <li>Rest for 10 to 15 minutes and have a drink and a snack.</li>
        <li>Drink extra water for the rest of the day and skip heavy exercise.</li>
        <li>If you feel faint, lie down with your feet up. Call the blood bank if it doesn&apos;t pass.</li>
      </ul>
    ),
  },
  {
    id: "final-word",
    title: "The final word",
    body: (
      <p>
        This is a general guide. Rules differ a little from country to country, and the staff at the blood bank always make the final check. If you
        have a health condition, ask your doctor first.
      </p>
    ),
  },
];

export default function EligibilityPage() {
  return (
    <>
      <PageIntro eyebrow="Before you give" title="Who can give blood?" description="A short guide to who can donate, how often, and how to look after yourself." />
      <Article
        sections={sections}
        aside={
          <div className="space-y-5">
            <OnThisPage sections={sections} />
            <div className="rounded-xl border bg-card p-5">
              <p className="font-semibold">Ready to help?</p>
              <p className="mt-1 text-sm text-muted-foreground">Join as a donor and we&apos;ll show you requests near you.</p>
              <Button asChild className="mt-4 w-full">
                <Link href="/register">Join as a donor</Link>
              </Button>
            </div>
          </div>
        }
      />
    </>
  );
}
