import Compatibility from "@/components/home/compatibility";
import Contact from "@/components/home/contact";
import Hero from "@/components/home/hero";
import { DonateQuiz, FaqSection, NeedNow, StoriesSection } from "@/components/home/live-sections";
import { region } from "@/components/home/map/current";
import OpenRequests from "@/components/home/open-requests";
import RequestSteps from "@/components/home/request-steps";
import StatsStrip from "@/components/home/stats-strip";
import SiteShell from "@/components/layout/site-shell";

// the sections alternate between the page colour and the card colour
// ?map=dots shows the dot grid map in the hero; anything else is the soft land
export default async function Home({ searchParams }: { searchParams: Promise<{ map?: string | string[] }> }) {
  const { map } = await searchParams;
  const look = map === "dots" ? "dots" : "softland";
  return (
    <SiteShell>
      <Hero region={region} look={look} />
      <StatsStrip regionSize={region.points.length} unit={region.unit.many} />
      <NeedNow />
      <RequestSteps />
      <OpenRequests region={region} />
      <DonateQuiz />
      <Compatibility />
      <StoriesSection />
      <FaqSection />
      <Contact />
    </SiteShell>
  );
}
