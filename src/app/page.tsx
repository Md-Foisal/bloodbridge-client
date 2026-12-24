import Contact from "@/components/home/contact";
import Hero from "@/components/home/hero";
import { DonateQuiz, FaqSection, NeedNow, StoriesSection } from "@/components/home/live-sections";
import { region } from "@/components/home/map/current";
import OpenRequests from "@/components/home/open-requests";
import RequestSteps from "@/components/home/request-steps";
import StatsStrip from "@/components/home/stats-strip";
import SiteShell from "@/components/layout/site-shell";
import HydrateLater from "@/components/shared/hydrate-later";

// the sections alternate between the page colour and the card colour
export default function Home() {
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
        <StoriesSection />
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
