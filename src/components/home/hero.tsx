import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BLOOD_GROUPS } from "@/lib/constants";
import { SITE_NAME } from "@/lib/site";
import { HeroSearch } from "./live-sections";
import NearestMap from "./nearest-map";
import type { Region } from "./map/region";

export default function Hero({ region }: { region: Region }) {
  return (
    <section aria-labelledby="hero-title">
      <div className="wrap grid items-center gap-10 py-12 md:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
        <div>
          <p className="eyebrow">
            {region.points.length} {region.unit.many} <span className="text-primary">/</span> {BLOOD_GROUPS.length} blood
            groups <span className="text-primary">/</span> nearest first
          </p>
          <h1 id="hero-title" className="heading-display mt-5">
            The right donor is usually one {region.unit.one} away.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-[1.55] text-muted-foreground">
            A blood request does not need to reach everyone. It needs the few people nearby who have the right group.{" "}
            {SITE_NAME} lists donors by blood group and area, so the closest match is the first one you see.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/register">Join as a donor</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/search">Search Donors</Link>
            </Button>
          </div>
          <HeroSearch />
        </div>
        <NearestMap region={region} />
      </div>
    </section>
  );
}
