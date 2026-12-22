import type { Metadata } from "next";
import Link from "next/link";
import DocPage, { DocNote, DocSection, docLink } from "@/components/site/doc-page";
import QaList, { type Qa } from "@/components/site/qa-list";
import { DONATION_GAP_DAYS } from "@/lib/constants";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Who can give blood?",
  description: "General guidance on who can usually give blood: age, weight, health, the gap between donations and common reasons to wait.",
};

const items: Qa[] = [
  {
    q: "How old do I have to be?",
    a: ["Most blood services accept donors from 17 or 18 up to about 65. Some take 16 year olds with a parent's consent, and some let regular donors continue past 65."],
  },
  {
    q: "Is there a minimum weight?",
    a: ["Usually about 50 kg. The amount taken is much the same for everyone, so for a smaller body it would be too large a share."],
  },
  {
    q: "How healthy do I need to be?",
    a: [
      "You should feel well on the day. Before a donation the staff commonly ask about your health and check things such as your haemoglobin, pulse and blood pressure.",
      "A condition that is under control does not always rule you out. Tell the staff about it and let them decide.",
    ],
  },
  {
    q: "How often can I give?",
    a: [
      "For whole blood, commonly about every three to four months. Some services allow a shorter gap and some ask for a longer one.",
      `${SITE_NAME} uses ${DONATION_GAP_DAYS} days for the reminder on your profile. If your blood service says otherwise, follow them.`,
    ],
  },
  {
    q: "When should I wait?",
    a: [
      "Many reasons are temporary. You are usually asked to wait if you have a cold, flu, fever or an infection, if you recently finished a course of antibiotics, or if you had a tattoo or piercing in the last few months.",
      "The same often applies after surgery or dental work, after some vaccines, after travel to places where malaria is common, and when your iron is low. Pregnancy means a wait until some months after the birth.",
      "How long each wait lasts differs from one blood service to another.",
    ],
  },
  {
    q: "Can I give while taking medicine?",
    a: ["Often yes. Many everyday medicines are not a problem. Some, such as blood thinners, usually mean a wait. Bring a list of what you take and the staff will tell you."],
  },
  {
    q: "Are some people asked not to give at all?",
    a: ["Yes. Some long-term conditions, and infections that can pass through blood, usually mean a person cannot donate. The rules protect both the donor and the patient, and your blood service can explain them in private."],
  },
  {
    q: "How do I get ready?",
    a: ["Eat a normal meal, drink plenty of water and sleep well the night before. Many services ask for an identity document. Plan to rest for a few minutes afterwards."],
  },
];

export default function EligibilityPage() {
  return (
    <DocPage
      eyebrow="Eligibility"
      title="Who can give blood?"
      lead="Most healthy adults can. The exact rules depend on where you live, so read this as a first check, not a decision."
    >
      <DocNote>
        Always follow the rules of your local blood service. The staff there make the final decision on the day, and this page is general guidance, not
        medical advice.
      </DocNote>

      <QaList items={items} open={[items[0].q]} />

      <DocSection title="Further reading">
        <p>
          The World Health Organization explains why regular voluntary donors matter on its{" "}
          <a href="https://www.who.int/campaigns/world-blood-donor-day" target="_blank" rel="noreferrer" className={docLink}>
            World Blood Donor Day page
          </a>
          .
        </p>
        <p>
          If you think you can give,{" "}
          <Link href="/register" className={docLink}>
            join as a donor
          </Link>{" "}
          and you will be listed for your blood group and area.
        </p>
      </DocSection>
    </DocPage>
  );
}
