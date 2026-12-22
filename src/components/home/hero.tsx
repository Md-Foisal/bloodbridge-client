import Link from "next/link";
import { Button } from "@/components/ui/button";
import { HeroDistrictProvider } from "@/hooks/use-hero-district";
import { NEED_BLOOD_HREF } from "@/lib/constants";
import { SITE_NAME } from "@/lib/site";
import { HeroGroupProvider } from "./hero-group";
import { HeroDonors, HeroLive, HeroSearch } from "./live-sections";
import type { Region } from "./map/region";
import NearestMap from "./nearest-map";

// runs while the page is still being read, before the map is painted. on the first visit of a tab's session
// (and only with motion allowed) it marks <html> so the map starts hidden and the opening plays from blank.
// with no javascript nothing is marked and the finished map shows. the mark is dropped after 4s whatever happens
const MAP_FIRST = `try{if(!matchMedia("(prefers-reduced-motion: reduce)").matches&&!sessionStorage.getItem("hero-map-opened")){var h=document.documentElement;h.classList.add("map-first");setTimeout(function(){h.classList.remove("map-first")},4000)}}catch(e){}`;

// the search and the map share one picked place and one blood group, kept by the providers around them
export default function Hero({ region }: { region: Region }) {
  return (
    <section aria-labelledby="hero-title">
      <script dangerouslySetInnerHTML={{ __html: MAP_FIRST }} />
      <HeroDistrictProvider initial={region.defaultFocus}>
        <HeroGroupProvider>
        <div className="wrap grid items-center gap-x-10 gap-y-7 py-7 md:py-10 lg:grid-cols-[1.05fr_0.95fr] xl:grid-cols-[minmax(0,1fr)_38.75rem] xl:gap-x-12 xl:py-8">
          <div>
            <HeroLive />
            <h1 id="hero-title" className="heading-display mt-3 sm:mt-5">
              The right donor is usually <span className="hero-underline">one {region.unit.one} away.</span>
            </h1>
            <p className="mt-4 max-w-xl text-lg leading-[1.55] text-muted-foreground sm:mt-6">
              A blood request does not need to reach everyone. It needs the few people nearby who have the right group.{" "}
              {SITE_NAME} lists donors by blood group and area, so the closest match is the first one you see.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3 sm:mt-8">
              <Button asChild size="lg">
                <Link href="/register">Join as a donor</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/search">Search Donors</Link>
              </Button>
              <Link
                href={NEED_BLOOD_HREF}
                className="py-2 text-[0.9375rem] font-semibold text-primary underline underline-offset-[5px] sm:ml-2.5"
              >
                Need blood now?
              </Link>
            </div>
            <HeroSearch unit={region.unit.one} />
            <HeroDonors />
          </div>
          <NearestMap region={region} />
        </div>
        </HeroGroupProvider>
      </HeroDistrictProvider>
    </section>
  );
}
