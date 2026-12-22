"use client";

import { useMutation } from "@tanstack/react-query";
import { motion } from "motion/react";
import { useState } from "react";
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
import { initials } from "@/lib/format";
import { districtName, upazilaName } from "@/lib/geo";
import { downloadDonorsPdf } from "@/lib/pdf";
import type { PublicDonor } from "@/lib/types";

export default function DonorSearch() {
  const [bloodGroup, setBloodGroup] = useState("");
  const [loc, setLoc] = useState({ districtId: "", upazilaId: "" });
  const [searched, setSearched] = useState<{ bloodGroup: string; districtId: string; upazilaId: string } | null>(null);
  const [pdfBusy, setPdfBusy] = useState(false);

  const search = useMutation({
    mutationFn: (q: { bloodGroup: string; districtId: string; upazilaId: string }) => endpoints.searchDonors(q),
    onError: (err) => toast.error(errorMessage(err)),
  });
  const donors: PublicDonor[] = search.data?.data ?? [];

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!bloodGroup && !loc.districtId) {
      toast.error("Pick a blood group or a district to search");
      return;
    }
    const q = { bloodGroup, ...loc };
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
          <form onSubmit={submit} className="grid gap-4 md:grid-cols-[repeat(3,minmax(0,1fr))_auto] md:items-end">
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
        <section className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <Users className="size-4" /> {donors.length} {donors.length === 1 ? "donor" : "donors"} found
            </p>
            {donors.length > 0 && (
              <Button variant="outline" onClick={pdf} disabled={pdfBusy}>
                {pdfBusy ? <Loader2 className="animate-spin" /> : <Download />} Download PDF
              </Button>
            )}
          </div>
          {donors.length === 0 ? (
            <EmptyState title="No donors match this search" description="Try a nearby upazila or another district." />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {donors.map((d, i) => (
                <motion.div
                  key={d.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i, 12) * 0.03 }}
                >
                  <Card className="h-full">
                    <CardContent className="flex items-center gap-4">
                      <Avatar className="size-14">
                        <AvatarImage src={d.image ?? undefined} alt={d.name} className="object-cover" />
                        <AvatarFallback>{initials(d.name)}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold">{d.name}</p>
                        <p className="mt-1 flex items-center gap-1 truncate text-sm text-muted-foreground">
                          <MapPin className="size-3.5 shrink-0" /> {d.upazila}, {d.district}
                        </p>
                      </div>
                      <BloodBadge group={d.bloodGroup} />
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </section>
      )}
      {search.isPending && (
        <p className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" /> Looking for donors…
        </p>
      )}
    </div>
  );
}
