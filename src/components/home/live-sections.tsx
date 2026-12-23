"use client";

import dynamic from "next/dynamic";
import { useDonateQuiz } from "@/hooks/use-donate-quiz";
import { useHeroLive } from "@/hooks/use-hero-live";
import { useQuickSearch } from "@/hooks/use-quick-search";
import { QUIZ_NOTE } from "@/lib/quiz";
import { useHeroGroup } from "./hero-group";
import { DonorFaces, LiveLine } from "./hero-live";
import NeedNowSection from "./need/need-now";
import QuickSearch from "./quick-search";
import Reveal from "./reveal";
import { SITE_NAME } from "@/lib/site";
import { Section, SectionHeading } from "./section";

// this file is the only place where the home page meets the data hooks.
// the parts it draws take plain props, so they can be shown with any data

// below the fold: the html comes with the page, the script arrives in its own small file
const DonateSection = dynamic(() => import("./donate/donate-section"));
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

// round 13: the cards, the "who can give" panel and the feed live in ./need
export function NeedNow() {
  return <NeedNowSection />;
}

// round 18: the quiz and "who can I give to" share one section (./donate)
export function DonateQuiz() {
  const quiz = useDonateQuiz();
  return <DonateSection quiz={quiz} note={QUIZ_NOTE} />;
}

export function StoriesSection() {
  return (
    <Section labelledBy="stories-title">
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
    <Section id="faq" labelledBy="faq-title" className="bg-card">
      {/* round 21: the faq lays out both columns itself, so its search can sit under the heading */}
      <Faq
        intro={
          <SectionHeading id="faq-title" title="Questions people ask first">
            Short answers about giving blood and about what this site shows of you. If yours is not here, write to us
            below.
          </SectionHeading>
        }
      />
    </Section>
  );
}
