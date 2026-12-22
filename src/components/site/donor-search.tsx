"use client";

import { useMutation } from "@tanstack/react-query";
import { motion } from "motion/react";
import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Download, Loader2, MapPin, Search, Users } from "lucide-react";
import { toast } from "sonner";
import BloodGroupSelect from "@/components/forms/blood-group-select";
import LocationSelect from "@/components/forms/location-select";
import EmptyState from "@/components/shared/empty-state";
import { BloodBadge } from "@/components/shared/status-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { endpoints, errorMessage } from "@/lib/api";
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

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!bloodGroup && !loc.districtId) {
      toast.error("Pick a blood group or a district to search");
      return;
    }
    const q: Query = { bloodGroup, ...loc };
    setSearched(q);
    search.mutate(q);
  }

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
          {donors.length === 0 ? (
            <EmptyState title="No donors match this search" description="Try a nearby upazila or another district." />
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
