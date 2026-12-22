"use client";

import { useMutation } from "@tanstack/react-query";
import { motion } from "motion/react";
import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Download, LocateFixed, Loader2, MapPin, Search, Users } from "lucide-react";
import { toast } from "sonner";
import BloodGroupSelect from "@/components/forms/blood-group-select";
import LocationSelect from "@/components/forms/location-select";
import EmptyState from "@/components/shared/empty-state";
import { BloodBadge } from "@/components/shared/status-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { region } from "@/components/home/map/current";
import { useMyLocation } from "@/hooks/use-my-location";
import { endpoints, errorMessage } from "@/lib/api";
import { BLOOD_GROUPS, NEED_BLOOD_HREF } from "@/lib/constants";
import { neighbours } from "@/lib/nearest";
import { formatDate, initials } from "@/lib/format";
import { districtName, upazilaName } from "@/lib/geo";
import { downloadDonorsPdf } from "@/lib/pdf";
import type { PublicDonor } from "@/lib/types";
import { readFilters } from "@/lib/url-filters";
import { cn } from "@/lib/utils";

function availabilityText(d: PublicDonor) {
  if (d.available === false) return "Not available right now";
  return d.eligible ? "Available now" : `Available from ${formatDate(d.nextEligibleAt)}`;
}

// useSearchParams needs a suspense boundary on a static page
export default function DonorSearch() {
  return (
    <Suspense fallback={<SearchForm initial={{ bloodGroup: "", districtId: "", upazilaId: "" }} />}>
      <SearchFromUrl />
    </Suspense>
  );
}

// a link from the home page's quick search lands here with the filters filled in
function SearchFromUrl() {
  const { bloodGroup, districtId, upazilaId } = readFilters(useSearchParams());
  return <SearchForm key={`${bloodGroup}|${districtId}|${upazilaId}`} initial={{ bloodGroup, districtId, upazilaId }} />;
}

type Query = { bloodGroup: string; districtId: string; upazilaId: string };

function SearchForm({ initial }: { initial: Query }) {
  const hasInitial = Boolean(initial.bloodGroup || initial.districtId);
  const [bloodGroup, setBloodGroup] = useState(initial.bloodGroup);
  const [loc, setLoc] = useState({ districtId: initial.districtId, upazilaId: initial.upazilaId });
  const [searched, setSearched] = useState<Query | null>(hasInitial ? initial : null);
  const [pdfBusy, setPdfBusy] = useState(false);

  const search = useMutation({
    mutationFn: (q: { bloodGroup: string; districtId: string; upazilaId: string }) => endpoints.searchDonors(q),
    onError: (err) => toast.error(errorMessage(err)),
  });
  const donors: PublicDonor[] = search.data?.data ?? [];

  // run the search once when the page was opened with filters in the link
  const ran = useRef(false);
  const { mutate } = search;
  useEffect(() => {
    if (ran.current || !hasInitial) return;
    ran.current = true;
    mutate(initial);
  }, [hasInitial, initial, mutate]);

  function run(q: Query) {
    setSearched(q);
    search.mutate(q);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!bloodGroup && !loc.districtId) {
      toast.error("Pick a blood group or a district to search");
      return;
    }
    run({ bloodGroup, ...loc });
  }

  // a quick group chip searches at once, keeping the place already picked
  function pickGroup(g: string) {
    setBloodGroup(g);
    run({ bloodGroup: g, ...loc });
  }

  // a district from "Use my location" or an "Also near" chip searches there at once
  function pickDistrict(districtId: string) {
    const next = { districtId, upazilaId: "" };
    setLoc(next);
    run({ bloodGroup, ...next });
  }

  const where = useMyLocation((d) => pickDistrict(d.id));
  // districts next to the one searched, offered when few donors were found there
  const near = searched?.districtId ? neighbours(region, searched.districtId, 3) : [];

  async function pdf() {
    if (!searched) return;
    setPdfBusy(true);
    try {
      await downloadDonorsPdf(donors, {
        bloodGroup: searched.bloodGroup,
        district: districtName(searched.districtId),
        upazila: upazilaName(searched.upazilaId),
      });
    } catch {
      toast.error("Couldn't make the PDF, try again");
    } finally {
      setPdfBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      <Card>
        <CardContent>
          <form onSubmit={submit} aria-label="Search donors" className="grid gap-5 md:grid-cols-[repeat(3,minmax(0,1fr))_auto] md:items-end">
            <BloodGroupSelect value={bloodGroup} onChange={setBloodGroup} id="search-blood" />
            <LocationSelect idPrefix="search" districtId={loc.districtId} upazilaId={loc.upazilaId} onChange={setLoc} />
            <Button type="submit" disabled={search.isPending} className="w-full md:w-auto">
              {search.isPending ? <Loader2 className="animate-spin" /> : <Search />} Search
            </Button>
          </form>
          <div className="mt-5 flex flex-col gap-4 border-t pt-5 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Quick blood group">
              {BLOOD_GROUPS.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => pickGroup(g)}
                  aria-pressed={searched?.bloodGroup === g}
                  className={cn(
                    "min-w-11 rounded-full border px-3 py-1 text-sm font-semibold tabular-nums hover:border-foreground",
                    searched?.bloodGroup === g && "border-foreground bg-foreground text-background",
                  )}
                >
                  {g.replace("-", "−")}
                </button>
              ))}
            </div>
            <div className="flex flex-col items-start gap-1 md:items-end">
              <Button type="button" variant="outline" size="sm" onClick={where.locate} disabled={where.busy}>
                {where.busy ? <Loader2 className="animate-spin" /> : <LocateFixed />} Use my location
              </Button>
              {where.message && (
                <p role="status" className="text-sm text-muted-foreground">
                  {where.message}
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* nothing shows until the first search, as the doc asks */}
      {searched && !search.isPending && search.isSuccess && (
        <section aria-labelledby="results-title" className="space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 id="results-title" className="heading-card flex items-center gap-2.5">
              <Users className="size-5 text-muted-foreground" aria-hidden /> {donors.length} {donors.length === 1 ? "donor" : "donors"} found
            </h2>
            {donors.length > 0 && (
              <Button variant="outline" onClick={pdf} disabled={pdfBusy}>
                {pdfBusy ? <Loader2 className="animate-spin" /> : <Download />} Download PDF
              </Button>
            )}
          </div>
          {donors.length > 0 && (
            <p className="text-muted-foreground">
              Next: <Link href={NEED_BLOOD_HREF} className="font-medium text-foreground underline underline-offset-4">post a request</Link> with
              the hospital and time. Donors like these see it and confirm they can give.
            </p>
          )}
          {donors.length < 3 && near.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-muted-foreground">Also near {districtName(searched.districtId)}:</span>
              {near.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => pickDistrict(d.id)}
                  className="rounded-full border px-3 py-1 text-sm hover:border-foreground"
                >
                  {d.name} <span className="text-muted-foreground">· {d.km} km</span>
                </button>
              ))}
            </div>
          )}
          {donors.length === 0 ? (
            <EmptyState
              title="No donors match this search"
              description="Try a nearby district, or post a request so donors who match can find you."
              action={
                <Button asChild variant="outline" size="sm">
                  <Link href={NEED_BLOOD_HREF}>Request blood instead</Link>
                </Button>
              }
            />
          ) : (
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {donors.map((d, i) => (
                <motion.li
                  key={d.id}
                  className="reveal"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: Math.min(i, 12) * 0.03, ease: "easeOut" }}
                >
                  <Card className="h-full">
                    <CardContent className="flex items-center gap-4">
                      <Avatar className="size-14">
                        <AvatarImage src={d.image ?? undefined} alt={d.name} className="object-cover" />
                        <AvatarFallback>{initials(d.name)}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        <h3 className="heading-card truncate text-lg">{d.name}</h3>
                        <p className="mt-0.5 flex items-center gap-1.5 truncate text-muted-foreground">
                          <MapPin className="size-4 shrink-0" aria-hidden /> {d.upazila}, {d.district}
                        </p>
                        {(d.eligible !== undefined || d.available === false) && (
                          <p
                            className={cn(
                              "mt-1 flex items-center gap-1.5 text-sm",
                              d.available !== false && d.eligible ? "font-medium text-success" : "text-muted-foreground",
                            )}
                          >
                            <span aria-hidden className="size-1.5 rounded-full bg-current" />
                            {availabilityText(d)}
                          </p>
                        )}
                      </div>
                      <BloodBadge group={d.bloodGroup} />
                    </CardContent>
                  </Card>
                </motion.li>
              ))}
            </ul>
          )}
        </section>
      )}
      {search.isPending && (
        <p role="status" className="flex items-center justify-center gap-2 py-10 text-muted-foreground">
          <Loader2 className="size-4 animate-spin" aria-hidden /> Looking for donors…
        </p>
      )}
    </div>
  );
}
