"use client";

import { useMutation } from "@tanstack/react-query";
import { motion } from "motion/react";
import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Download, Loader2, LocateFixed, MapPin, Search, SearchX, Users } from "lucide-react";
import { toast } from "sonner";
import BloodGroupSelect from "@/components/forms/blood-group-select";
import LocationSelect from "@/components/forms/location-select";
import { region } from "@/components/home/map/current";
import PaginationBar from "@/components/shared/pagination-bar";
import { BloodBadge } from "@/components/shared/status-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { endpoints, errorMessage } from "@/lib/api";
import { BLOOD_GROUPS, NEED_BLOOD_HREF } from "@/lib/constants";
import { formatDate, initials } from "@/lib/format";
import { districtName, upazilaName } from "@/lib/geo";
import { downloadDonorsPdf } from "@/lib/pdf";
import type { PublicDonor } from "@/lib/types";
import { readFilters } from "@/lib/url-filters";
import { cn } from "@/lib/utils";
import Chip from "./chip";
import { useMyLocation } from "@/hooks/use-my-location";
import { neighbours } from "@/lib/nearest";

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
// what was searched: the filters, plus the compatible groups switch and the page
type Searched = Query & { includeCompatible: boolean; page: number };

const PAGE = 12;

function SearchForm({ initial }: { initial: Query }) {
  const hasInitial = Boolean(initial.bloodGroup || initial.districtId);
  const [bloodGroup, setBloodGroup] = useState(initial.bloodGroup);
  const [loc, setLoc] = useState({
    districtId: initial.districtId,
    upazilaId: initial.upazilaId,
  });
  const [compatible, setCompatible] = useState(false);
  const [searched, setSearched] = useState<Searched | null>(hasInitial ? { ...initial, includeCompatible: false, page: 1 } : null);
  const [pdfBusy, setPdfBusy] = useState(false);

  const search = useMutation({
    mutationFn: (q: Searched) => endpoints.searchDonors({ ...q, limit: PAGE }),
    onError: (err) => toast.error(errorMessage(err)),
  });
  const donors: PublicDonor[] = search.data?.data ?? [];
  const total = search.data?.meta?.total ?? donors.length;
  const resultsTop = useRef<HTMLElement>(null);

  // run the search once when the page was opened with filters in the link
  const ran = useRef(false);
  const { mutate } = search;
  useEffect(() => {
    if (ran.current || !hasInitial) return;
    ran.current = true;
    mutate({ ...initial, includeCompatible: false, page: 1 });
  }, [hasInitial, initial, mutate]);

  // a new search starts on page 1
  function run(q: Query, includeCompatible = compatible) {
    const next = { ...q, includeCompatible, page: 1 };
    setSearched(next);
    search.mutate(next);
  }

  function goPage(page: number) {
    if (!searched) return;
    const next = { ...searched, page };
    setSearched(next);
    search.mutate(next, { onSuccess: () => resultsTop.current?.scrollIntoView({ block: "start" }) });
  }

  function toggleCompatible(on: boolean) {
    setCompatible(on);
    // with a group already searched, the results follow the switch at once
    if (searched?.bloodGroup) run(searched, on);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!bloodGroup && !loc.districtId) {
      toast.error("Pick a blood group or a district to search");
      return;
    }
    run({ bloodGroup, ...loc });
  }

  // a quick group chip fills the form and searches at once, keeping the place already picked
  function pickGroup(g: string) {
    setBloodGroup(g);
    run({ bloodGroup: g, ...loc });
  }

  // a district from "Use my location" or an "Also try" chip is filled in and searched at once, with the group already picked
  function tryDistrict(districtId: string) {
    setLoc({ districtId, upazilaId: "" });
    run({ bloodGroup, districtId, upazilaId: "" });
  }
  // the position is only compared with the district centres in the browser: nothing is stored or sent
  const location = useMyLocation((d) => tryDistrict(d.id));

  // the three districts whose centre is closest to the one that was searched
  const nearby = searched?.districtId ? neighbours(region, searched.districtId, 3) : [];
  const alsoTry = nearby.length > 0 && (
    <div className="flex flex-wrap items-center gap-2">
      <p className="text-sm font-medium">Also try</p>
      {nearby.map((d) => (
        <Chip key={d.id} aria-pressed={undefined} onClick={() => tryDistrict(d.id)}>
          {d.name} <span className="font-normal text-muted-foreground">{d.km} km</span>
        </Chip>
      ))}
    </div>
  );

  async function pdf() {
    if (!searched) return;
    setPdfBusy(true);
    try {
      // the pdf lists every donor found, not only this page
      const all: PublicDonor[] = [];
      for (let page = 1; page <= 20; page++) {
        const res = await endpoints.searchDonors({ ...searched, page, limit: 50 });
        all.push(...res.data);
        if (page >= (res.meta?.pages ?? 1)) break;
      }
      await downloadDonorsPdf(all, {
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
          <div role="group" aria-labelledby="quick-pick" className="mb-5 flex flex-col gap-2.5 border-b pb-5 sm:flex-row sm:items-center sm:gap-4">
            <p id="quick-pick" className="eyebrow shrink-0">
              Quick pick
            </p>
            <div className="flex flex-wrap gap-2">
              {BLOOD_GROUPS.map((g) => (
                <Chip key={g} on={bloodGroup === g} onClick={() => pickGroup(g)}>
                  {g.replace("-", "−")}
                </Chip>
              ))}
            </div>
          </div>
          <form onSubmit={submit} aria-label="Search donors" className="grid gap-5 md:grid-cols-[repeat(3,minmax(0,1fr))_auto] md:items-end">
            <BloodGroupSelect value={bloodGroup} onChange={setBloodGroup} id="search-blood" />
            <LocationSelect idPrefix="search" districtId={loc.districtId} upazilaId={loc.upazilaId} onChange={setLoc} />
            <Button type="submit" disabled={search.isPending} className="w-full md:w-auto">
              {search.isPending ? <Loader2 className="animate-spin" /> : <Search />} Search
            </Button>
          </form>
          <div className="mt-5 flex items-start justify-between gap-4 border-b pb-5">
            <div className="min-w-0">
              <Label htmlFor="compatible-switch">Include compatible groups</Label>
              <p className="mt-1 text-sm text-muted-foreground">Also show donors whose group can give to the one you picked. Exact matches come first.</p>
            </div>
            <Switch id="compatible-switch" checked={compatible} onCheckedChange={toggleCompatible} />
          </div>
          <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-4">
            <Button type="button" variant="outline" size="sm" className="h-9 self-start" onClick={location.locate} disabled={location.busy}>
              {location.busy ? <Loader2 className="animate-spin" /> : <LocateFixed />} Use my location
            </Button>
            <p role="status" className="text-sm leading-snug text-muted-foreground">
              {location.message ? `${location.message}${location.status === "done" ? ". Your location is not stored or sent." : ""}` : "Fills in the nearest district. Your location is not stored or sent."}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* nothing shows until the first search, as the doc asks */}
      {searched && !search.isPending && search.isSuccess && (
        <section ref={resultsTop} aria-labelledby="results-title" className="scroll-mt-24 space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 id="results-title" className="heading-card flex items-center gap-2.5">
              <Users className="size-5 text-muted-foreground" aria-hidden /> {total} {total === 1 ? "donor" : "donors"} found
            </h2>
            {donors.length > 0 && (
              <Button variant="outline" onClick={pdf} disabled={pdfBusy}>
                {pdfBusy ? <Loader2 className="animate-spin" /> : <Download />} Download PDF
              </Button>
            )}
          </div>
          {donors.length === 0 ? (
            <div className="rounded-xl border border-dashed bg-card px-6 py-12 text-center sm:py-14">
              <div aria-hidden className="mx-auto flex size-10 items-center justify-center rounded-lg border text-muted-foreground">
                <SearchX className="size-[1.125rem]" />
              </div>
              <h3 className="heading-card mt-4">No donors match this search</h3>
              <p className="mx-auto mt-2 max-w-md leading-relaxed text-muted-foreground">
                {searched.upazilaId ? "Try the whole district, or a district next to it." : "Try a district next to it."} You can also post a request: it goes on the
                public list, and a donor with a matching group can confirm it.
              </p>
              {alsoTry && <div className="mx-auto mt-6 flex max-w-md justify-center border-t pt-5 [&>div]:justify-center">{alsoTry}</div>}
              <div className="mt-7">
                <Button asChild size="lg" className="w-full sm:w-auto">
                  <Link href={NEED_BLOOD_HREF}>Request blood instead</Link>
                </Button>
              </div>
              <p className="mt-4 text-sm text-muted-foreground">Posting needs an account. You are asked to log in first.</p>
            </div>
          ) : (
            <>
              <p className="max-w-3xl leading-relaxed text-muted-foreground">
                <span className="font-medium text-foreground">What happens next.</span> Phone numbers and emails are not shown in the search. Post a request with the
                hospital, the date and the time. When a donor with a matching group confirms it, their name and email reach you.{" "}
                <Link href={NEED_BLOOD_HREF} className="font-medium whitespace-nowrap text-foreground underline underline-offset-4">
                  Post a request
                </Link>
              </p>
              <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {donors.map((d, i) => (
                  <motion.li
                    key={d.id}
                    className="reveal"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.35,
                      delay: Math.min(i, 12) * 0.03,
                      ease: "easeOut",
                    }}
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
                        <div className="flex shrink-0 flex-col items-end gap-1.5">
                          <BloodBadge group={d.bloodGroup} />
                          {d.match === "compatible" && <span className="text-xs font-medium text-muted-foreground">Compatible</span>}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.li>
                ))}
              </ul>
              <PaginationBar meta={search.data?.meta} onPage={goPage} className="rounded-xl border bg-card px-4 py-3" />
              {alsoTry}
            </>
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
