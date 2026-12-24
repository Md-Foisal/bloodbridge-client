import Contact from "@/components/home/contact";
import Hero from "@/components/home/hero";
import { DonateQuiz, FaqSection, NeedNow, StoriesSection } from "@/components/home/live-sections";
import { region } from "@/components/home/map/current";
import OpenRequests from "@/components/home/open-requests";
import RequestSteps from "@/components/home/request-steps";
import StatsStrip from "@/components/home/stats-strip";
import SiteShell from "@/components/layout/site-shell";
import HydrateLater from "@/components/shared/hydrate-later";
import { publicGet } from "@/lib/public-api";
import type { PublicStory } from "@/lib/stories";

// the sections alternate between the page colour and the card colour
export default async function Home() {
  // published stories, read again at most once a minute
  const stories = (await publicGet<PublicStory[]>("/stories")) ?? [];
  return (
    <SiteShell>
      <Hero region={region} />
      {/* below the fold: drawn in the html at once, made interactive when it comes near or the browser is free */}
      <HydrateLater>
        <StatsStrip regionSize={region.points.length} unit={region.unit.many} />
      </HydrateLater>
      <HydrateLater>
        <NeedNow />
      </HydrateLater>
      <HydrateLater>
        <RequestSteps />
      </HydrateLater>
      <HydrateLater>
        <OpenRequests region={region} />
      </HydrateLater>
      <HydrateLater>
        <DonateQuiz />
      </HydrateLater>
      <HydrateLater>
        <StoriesSection stories={stories} />
      </HydrateLater>
      <HydrateLater>
        <FaqSection />
      </HydrateLater>
      <HydrateLater>
        <Contact />
      </HydrateLater>
    </SiteShell>
  );
}
