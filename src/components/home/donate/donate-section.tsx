"use client";

import { Tabs as TabsPrimitive } from "radix-ui";
import { useState } from "react";
import { DONATION_GAP_DAYS, type BloodGroup } from "@/lib/constants";
import { cn } from "@/lib/utils";
import Reveal from "../reveal";
import { Section, SectionHeading } from "../section";
import { ColourKey, CompatGrid, donorsOf, receiversOf, show } from "./compat";
import QuizPanel, { type QuizState } from "./quiz-panel";

const FACTS = [
  "The donation takes about 10 minutes, about an hour with the health check.",
  "Your blood is split into red cells, plasma and platelets.",
  `Wait ${DONATION_GAP_DAYS} days between donations while your body rebuilds its red cells.`,
];

type Tab = "quiz" | "give";

const trigger =
  "inline-flex h-9 items-center justify-center rounded-full px-3.5 text-sm font-semibold whitespace-nowrap text-muted-foreground outline-none transition-colors duration-150 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background data-[state=active]:bg-foreground data-[state=active]:text-background motion-reduce:transition-none sm:px-4";

// "Can I donate?" and "Who can receive your blood" as one section. the facts on the left,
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
          <ul className="mt-6 list-disc space-y-2 pl-5 text-[0.9375rem] leading-relaxed text-muted-foreground marker:text-foreground/40 sm:mt-7">
            {FACTS.map((fact) => (
              <li key={fact}>{fact}</li>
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
