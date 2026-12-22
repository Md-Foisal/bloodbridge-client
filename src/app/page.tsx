import Compatibility from "@/components/home/compatibility";
import Contact from "@/components/home/contact";
import Hero from "@/components/home/hero";
import { bangladesh } from "@/components/home/map/bangladesh";
import OpenRequests from "@/components/home/open-requests";
import RequestSteps from "@/components/home/request-steps";
import StatsStrip from "@/components/home/stats-strip";
import SiteShell from "@/components/layout/site-shell";

// the region the home page shows. swap this for another region file to change the map
const region = bangladesh;

export default function Home() {
  return (
    <SiteShell>
      <Hero region={region} />
      <StatsStrip regionSize={region.points.length} unit={region.unit.many} />
      <Compatibility />
      <RequestSteps />
      <OpenRequests region={region} />
      <Contact />
    </SiteShell>
  );
}
