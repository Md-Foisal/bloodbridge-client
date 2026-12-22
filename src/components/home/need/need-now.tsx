"use client";

import { cn } from "@/lib/utils";
import Reveal from "../reveal";
import { Section, SectionHeading } from "../section";
import NeedFeed from "./need-feed";
import NeedGrid from "./need-grid";
import { useNeedData } from "./use-need-data";

// "Blood needed now": the eight group cards take two thirds, the feed one third at the very same height
// (it scrolls inside), and one quiet line runs under both. phones: cards, the line, then the feed
export default function NeedNow() {
  const need = useNeedData();
  const summary = need.view?.summary;
  // "O− can give to everyone": the donor's side of the table, once and quiet
  const gives = need.view?.cards.find((c) => c.givesText)?.givesText;

  return (
    <Section labelledBy="need-title">
      <SectionHeading id="need-title" title="Blood needed now">
        A group is short when it has more open requests than donors ready to give today. Pick a group to see who can
        give to it.
      </SectionHeading>
      <div className="mt-10 grid gap-x-5 gap-y-4 lg:grid-cols-[2fr_1fr]">
        <Reveal className="lg:col-start-1 lg:row-start-1">
          <NeedGrid cards={need.view?.cards} loading={need.loading} />
        </Reveal>
        {(summary || gives) && (
          <p className="flex flex-col gap-x-6 gap-y-1 text-sm text-muted-foreground sm:flex-row sm:items-baseline sm:justify-between lg:col-span-2 lg:row-start-2">
            {summary && (
              // the band's own sentence, in the band's own red: red ink only when a group is short
              <span aria-live="polite" data-need-short={summary.short} className={cn("inline-flex items-baseline gap-2", summary.short && "text-primary")}>
                {summary.short && <span aria-hidden className="size-1.5 shrink-0 -translate-y-0.5 rounded-full bg-primary" />}
                {summary.text}
              </span>
            )}
            {gives && <span className="sm:ml-auto">{gives}</span>}
          </p>
        )}
        {/* wide screens: the feed takes the height of the cards, not the other way round */}
        <Reveal delay={0.08} className="relative mt-2 lg:col-start-2 lg:row-start-1 lg:mt-0">
          <NeedFeed
            items={need.feed}
            seeAllHref={need.seeAllHref}
            loading={need.feedLoading}
            failed={need.feedFailed}
            className="lg:absolute lg:inset-0"
          />
        </Reveal>
      </div>
    </Section>
  );
}
