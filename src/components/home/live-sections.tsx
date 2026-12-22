"use client";

import dynamic from "next/dynamic";
import { useDonateQuiz } from "@/hooks/use-donate-quiz";
import { useActivity, useBloodNeed } from "@/hooks/use-home-data";
import { useHeroLive } from "@/hooks/use-hero-live";
import { useQuickSearch } from "@/hooks/use-quick-search";
import { QUIZ_NOTE } from "@/lib/quiz";
import ActivityFeed from "./activity-feed";
import { useHeroGroup } from "./hero-group";
import { DonorFaces, LiveLine } from "./hero-live";
import NeedBand from "./need-band";
import QuickSearch from "./quick-search";
import Reveal from "./reveal";
import { SITE_NAME } from "@/lib/site";
import { Section, SectionHeading } from "./section";

// this file is the only place where the home page meets the data hooks.
// the parts it draws take plain props, so they can be shown with any data

// below the fold: the html comes with the page, the script arrives in its own small file
const QuizCard = dynamic(() => import("./quiz-card"));
const Stories = dynamic(() => import("./stories"));
const Faq = dynamic(() => import("./faq"));

// "district" from the region becomes the label "District"
export function HeroSearch({ unit }: { unit?: string }) {
  const search = useQuickSearch();
  // the map colours the districts by the group picked here
  const shared = useHeroGroup();
  const set: typeof search.set = (patch) => {
    if (patch.bloodGroup !== undefined) shared?.setGroup(patch.bloodGroup);
    search.set(patch);
  };
  return <QuickSearch {...search} set={set} unit={unit && unit[0].toUpperCase() + unit.slice(1)} />;
}

// the line above the headline: critical requests now and the last donation
export function HeroLive() {
  const live = useHeroLive();
  return <LiveLine critical={live.criticalCount} ago={live.lastDonationAgo} />;
}

// the photos and the donor count under the search
export function HeroDonors() {
  const live = useHeroLive();
  return <DonorFaces donors={live.donors} faces={live.faces} />;
}

export function NeedNow() {
  const need = useBloodNeed();
  const activity = useActivity();
  const critical = need.data?.filter((g) => g.level === "critical").length ?? 0;

  return (
    <Section labelledBy="need-title">
      <SectionHeading id="need-title" title="Blood needed now">
        The level for each group comes from the requests that are open at this moment, with urgent ones counted
        heavier. Pick a group to see its requests.
      </SectionHeading>
      <div className="mt-10 grid gap-5 lg:grid-cols-[1.45fr_1fr]">
        <Reveal className="flex flex-col">
          <NeedBand groups={need.data} loading={need.isPending} failed={need.isError} />
          <p className="mt-4 text-sm text-muted-foreground" aria-live="polite">
            {need.data &&
              (critical
                ? `${critical} of 8 groups ${critical === 1 ? "is" : "are"} at a critical level. More bars mean more need.`
                : "No group is at a critical level right now. More bars mean more need.")}
          </p>
        </Reveal>
        <Reveal delay={0.08}>
          <ActivityFeed events={activity.data} loading={activity.isPending} failed={activity.isError} />
        </Reveal>
      </div>
    </Section>
  );
}

export function DonateQuiz() {
  const quiz = useDonateQuiz();
  return (
    <Section labelledBy="quiz-title" className="bg-card">
      <div className="grid items-start gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <SectionHeading id="quiz-title" title="Can I donate?">
          {quiz.total} short questions, about a minute. Nothing you answer is saved or sent anywhere.
        </SectionHeading>
        <Reveal>
          <QuizCard quiz={quiz} note={QUIZ_NOTE} />
        </Reveal>
      </div>
    </Section>
  );
}

export function StoriesSection() {
  return (
    <Section labelledBy="stories-title" className="bg-card">
      <SectionHeading id="stories-title" title="How it plays out">
        Sample stories that show how a donor, a family and a volunteer use {SITE_NAME}.
      </SectionHeading>
      <Reveal className="mt-10">
        <Stories />
        <p className="mt-6 text-sm text-muted-foreground">Illustrative stories for this demo; names and photos are placeholders.</p>
      </Reveal>
    </Section>
  );
}

export function FaqSection() {
  return (
    <Section id="faq" labelledBy="faq-title">
      <div className="grid items-start gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <SectionHeading id="faq-title" title="Questions people ask first">
          Short answers about giving blood and about what this site shows of you. If yours is not here, write to us
          below.
        </SectionHeading>
        <Reveal>
          <Faq />
        </Reveal>
      </div>
    </Section>
  );
}
