"use client";

import { CalendarClock, HandHeart, Timer, type LucideIcon } from "lucide-react";
import { Tabs as TabsPrimitive } from "radix-ui";
import { useState } from "react";
import { DONATION_GAP_DAYS, type BloodGroup } from "@/lib/constants";
import { cn } from "@/lib/utils";
import Reveal from "../reveal";
import { Section, SectionHeading } from "../section";
import { ColourKey, CompatGrid, donorsOf, receiversOf, show } from "./compat";
import QuizPanel, { type QuizState } from "./quiz-panel";

// "short" is the one line phones show
const FACTS: { icon: LucideIcon; title: string; short: string; text: string }[] = [
  { icon: Timer, title: "About 10 minutes", short: "About 10 minutes to give", text: "The donation itself. With the check before, about an hour." },
  { icon: HandHeart, title: "Up to 3 people", short: "One donation helps up to 3 people", text: "One donation is split into red cells, plasma and platelets." },
  { icon: CalendarClock, title: `${DONATION_GAP_DAYS} days apart`, short: `${DONATION_GAP_DAYS} days between donations`, text: "Your body rebuilds its red cells in between." },
];

type Tab = "quiz" | "give";

const trigger =
  "inline-flex h-9 items-center justify-center rounded-full px-3.5 text-sm font-semibold whitespace-nowrap text-muted-foreground outline-none transition-colors duration-150 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background data-[state=active]:bg-foreground data-[state=active]:text-background motion-reduce:transition-none sm:px-4";

// round 18: "Can I donate?" and "Who can receive your blood" as one section. the facts on the left,
// one card on the right with the quiz and the compatibility grid as two tabs
export default function DonateSection({ quiz, note }: { quiz: QuizState; note: string }) {
  const [tab, setTab] = useState<Tab>("quiz");
  const [mine, setMine] = useState<BloodGroup>("A-");
  const receivers = receiversOf(mine);

  return (
    <Section id="can-i-donate" labelledBy="quiz-title" className="bg-card">
      <div className="grid items-start gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <div>
          <SectionHeading id="quiz-title" title="Can I donate?">
            {quiz.total} short questions, about a minute. Then see which groups your blood can help. Nothing you answer is
            saved or sent anywhere.
          </SectionHeading>
          <ul className="mt-6 grid gap-y-2.5 sm:mt-7 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-4 lg:mt-9 lg:grid-cols-1 lg:gap-y-6">
            {FACTS.map(({ icon: Icon, title, short, text }) => (
              <li key={title} className="flex items-center gap-3 sm:items-start">
                <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full border border-foreground/25 text-foreground sm:size-9">
                  <Icon className="size-3.5 sm:size-4" strokeWidth={1.75} />
                </span>
                <span className="min-w-0 text-sm font-medium sm:hidden">{short}</span>
                <span className="hidden min-w-0 sm:block">
                  <span className="block font-semibold">{title}</span>
                  <span className="mt-0.5 block text-sm leading-snug text-muted-foreground">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <Reveal>
          <TabsPrimitive.Root value={tab} onValueChange={(v) => setTab(v as Tab)} className="flex min-h-[29rem] flex-col rounded-xl border sm:min-h-[36.5rem] bg-background p-5 sm:p-7">
            <TabsPrimitive.List aria-label="Donate tools" className="flex w-fit max-w-full gap-1 self-start rounded-full border bg-card p-1">
              <TabsPrimitive.Trigger value="quiz" className={trigger}>
                Can I donate?
              </TabsPrimitive.Trigger>
              <TabsPrimitive.Trigger value="give" className={trigger}>
                Who can I give to?
              </TabsPrimitive.Trigger>
            </TabsPrimitive.List>

            <TabsPrimitive.Content value="quiz" className="mt-6 flex flex-1 flex-col outline-none data-[state=inactive]:hidden">
              <QuizPanel
                quiz={quiz}
                onGiveTo={() => {
                  setTab("give");
                }}
              />
            </TabsPrimitive.Content>

            <TabsPrimitive.Content value="give" className="mt-6 flex flex-1 flex-col outline-none data-[state=inactive]:hidden">
              <p aria-live="polite" className="leading-relaxed">
                <strong className="font-semibold">{show(mine)}</strong> can give to {receivers.length} of the 8 groups:{" "}
                {receivers.map(show).join(", ")}. It can receive from {donorsOf(mine).map(show).join(", ")}.
              </p>
              <div className="mt-4">
                <CompatGrid mine={mine} onPick={setMine} />
              </div>
              <div className="mt-4">
                <ColourKey />
              </div>
            </TabsPrimitive.Content>

            <p className={cn("mt-6 border-t pt-4 text-sm text-muted-foreground")}>
              {tab === "quiz" ? note : "This is the general red cell rule. The hospital always cross-matches before a transfusion."}
            </p>
          </TabsPrimitive.Root>
        </Reveal>
      </div>
    </Section>
  );
}
