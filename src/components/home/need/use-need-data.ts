"use client";

import { useEffect, useState } from "react";
import { useActivity } from "@/hooks/use-home-data";
import { useNeedNow } from "@/hooks/use-need-now";

// the one place where "Blood needed now" meets its data. the cards and the feed take plain props

type Need = ReturnType<typeof useNeedNow>;
// everything the cards print, exactly as the hook hands it over
export type NeedView = NonNullable<Need["view"]>;
export type NeedCard = NeedView["cards"][number];
export type NeedFeedItem = Pick<NonNullable<ReturnType<typeof useActivity>["data"]>[number], "id" | "type" | "text" | "ago" | "at" | "isNew">;

export interface NeedData {
  // null while the server does not send ready counts: then no card is drawn, and never an older kind of level
  view: NeedView | null;
  loading: boolean;
  feed?: NeedFeedItem[];
  feedLoading: boolean;
  feedFailed: boolean;
  seeAllHref?: string;
}

// dev only: lets a screenshot run feed the section without a server. set
//   window.__needFixture = { view: { cards, summary }, feed: [{ id, type, text, ago, at, isNew }], seeAllHref }
// (view is what useNeedNow().view has, feed what useActivity().data has), then run
// window.dispatchEvent(new Event("needfixture")). a fixture set before the page loads is read too.
// set it again with one more feed line on top, isNew: true, to see the slide. never read in a production build
const DEV = process.env.NODE_ENV !== "production";
type Fixture = { view?: NeedView | null; feed?: NeedFeedItem[]; seeAllHref?: string };
type DevWindow = { __needFixture?: Fixture };

export function useNeedData(): NeedData {
  const need = useNeedNow();
  const activity = useActivity();
  const [fixture, setFixture] = useState<Fixture>();

  useEffect(() => {
    if (!DEV) return;
    const read = () => setFixture((window as DevWindow).__needFixture);
    read();
    window.addEventListener("needfixture", read);
    return () => window.removeEventListener("needfixture", read);
  }, []);

  if (DEV && fixture) {
    return { view: fixture.view ?? null, loading: false, feed: fixture.feed, feedLoading: false, feedFailed: false, seeAllHref: fixture.seeAllHref };
  }
  return {
    view: need.view,
    loading: need.isPending,
    feed: activity.data,
    feedLoading: activity.isPending,
    feedFailed: activity.isError,
    seeAllHref: activity.seeAllHref,
  };
}
