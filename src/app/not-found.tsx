import Link from "next/link";
import MiniMap from "@/components/home/map/mini-map";
import { region } from "@/components/home/map/current";
import SiteShell from "@/components/layout/site-shell";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <SiteShell>
      <section className="wrap grid items-center gap-10 py-20 md:grid-cols-[1.2fr_0.8fr] md:py-28">
        <div>
          <p className="eyebrow">
            Error <span className="text-primary">/</span> 404
          </p>
          <h1 className="heading-display mt-5">This page is not on the map.</h1>
          <p className="mt-6 max-w-xl text-lg leading-[1.55] text-muted-foreground">
            The link may be old or mistyped. The requests and the donor search are still where they were.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/">Go home</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/donation-requests">See donation requests</Link>
            </Button>
          </div>
        </div>
        <MiniMap region={region} dot={6} className="mx-auto hidden w-full max-w-64 md:block" />
      </section>
    </SiteShell>
  );
}
