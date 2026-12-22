"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { useNow } from "@/hooks/use-now";
import { endpoints } from "@/lib/api";
import { countdownLabel } from "@/lib/countdown";
import { dropGroup, dropOrigin, donorsByDistrict, type DropOrigin } from "@/lib/drop-origin";
import { region as defaultRegion } from "@/components/home/map/current";
import type { Region } from "@/components/home/map/region";
import { districts } from "@/lib/geo";
import type { BloodGroup, Urgency } from "@/lib/constants";
import type { ActivityEvent } from "@/lib/types";

// ---------- colour by blood group ----------

export interface Coverage {
  // donors per district id, only districts that have any
  byDistrict: Record<string, number>;
  max: number;
  total: number;
  // 0 = no donors, 1..5 = few to many, scaled to the busiest district
  step: (districtId: string) => 0 | 1 | 2 | 3 | 4 | 5;
}

// off (no request at all) when no group is chosen: "Any group" means no colouring
export function useCoverage(bloodGroup: string | null | undefined) {
  return useQuery({
    queryKey: ["stats", "coverage", bloodGroup],
    queryFn: async () => (await endpoints.coverage(bloodGroup ?? undefined)).data,
    enabled: Boolean(bloodGroup),
    staleTime: 60_000,
    placeholderData: (prev) => prev,
    select: (rows): Coverage => {
      const byDistrict: Record<string, number> = {};
      for (const r of rows) if (r.donors > 0) byDistrict[r.districtId] = r.donors;
      const counts = Object.values(byDistrict);
      const max = counts.length ? Math.max(...counts) : 0;
      return {
        byDistrict,
        max,
        total: counts.reduce((a, b) => a + b, 0),
        step: (id) => {
          const n = byDistrict[id] ?? 0;
          if (!n || !max) return 0;
          return Math.max(1, Math.min(5, Math.ceil((n / max) * 5))) as 1 | 2 | 3 | 4 | 5;
        },
      };
    },
  });
}

// ---------- new request ripple ----------

export interface NewRequestEvent {
  districtId: string;
  district: string;
  bloodGroup: BloodGroup | null;
  at: string;
}

const byName = new Map(districts.map((d) => [d.name.toLowerCase(), d.id]));

// activity events carry the district's name; the map works with ids
export function districtIdByName(name: string | null | undefined) {
  return name ? (byName.get(name.toLowerCase()) ?? null) : null;
}

// checks the activity feed every 60 s while the tab is visible (react query pauses polling in a hidden tab).
// the first load only sets the starting point, so old requests never ripple.
// onNew gets every request posted since the last check, oldest first. the hero's live line and the
// need band are refreshed at the same moment so all numbers agree
export function useNewRequests(onNew: (events: NewRequestEvent[]) => void) {
  const qc = useQueryClient();
  const seen = useRef<number | null>(null);
  const handler = useRef(onNew);
  useEffect(() => {
    handler.current = onNew;
  });

  const query = useQuery({
    queryKey: ["stats", "activity", "watch"],
    queryFn: async () => (await endpoints.activity(20)).data,
    refetchInterval: 60_000,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
    staleTime: 0,
  });

  const { data, dataUpdatedAt } = query;
  useEffect(() => {
    if (!data) return;
    const times = (e: ActivityEvent) => new Date(e.at).getTime();
    const newest = data.reduce((m, e) => Math.max(m, times(e) || 0), 0);
    if (seen.current === null) {
      seen.current = newest;
      return;
    }
    const since = seen.current;
    const fresh = data
      .filter((e) => e.type === "request_posted" && times(e) > since)
      .sort((a, b) => times(a) - times(b))
      .flatMap((e): NewRequestEvent[] => {
        const districtId = districtIdByName(e.district);
        return districtId ? [{ districtId, district: e.district ?? "", bloodGroup: e.bloodGroup, at: e.at }] : [];
      });
    seen.current = Math.max(since, newest);
    if (!fresh.length) return;
    handler.current(fresh);
    void qc.invalidateQueries({ queryKey: ["stats", "need"] });
    void qc.invalidateQueries({ queryKey: ["stats", "activity"], predicate: (q) => q.queryKey[2] !== "watch" });
    void qc.invalidateQueries({ queryKey: ["requests", "pending", "pins"] });
  }, [data, dataUpdatedAt, qc]);
}

// ---------- request dots ----------

export interface RequestPin {
  id: string;
  districtId: string;
  district: string;
  // the request's upazila, for placing its glow; null on old requests without one
  upazilaId: string | null;
  upazila: string | null;
  bloodGroup: BloodGroup;
  hospitalName: string;
  urgency: Urgency;
  // "in 3 days", "in 5h", "Tomorrow 10:30 AM", "" before the client clock is known
  when: string;
  // "B+ · Chattogram Medical College Hospital · in 3 days"
  label: string;
  href: string;
}

// open requests for the dots on the map, public fields only (no names, phone, address or message).
// red means "needed right now": only pending ones whose time is still ahead (the server filters that),
// checked again every minute while the tab is visible so a taken or passed request loses its glow
export function useRequestPins(limit = 50) {
  const now = useNow(60_000);
  const query = useQuery({
    queryKey: ["requests", "pending", "pins", limit],
    queryFn: async () => (await endpoints.pendingRequests({ page: 1, limit, current: true })).data,
    staleTime: 30_000,
    refetchInterval: 60_000,
    refetchIntervalInBackground: false,
    select: (rows) =>
      rows.map((r) => ({
        id: r._id,
        districtId: r.recipientDistrictId,
        district: r.recipientDistrict,
        upazilaId: r.recipientUpazilaId || null,
        upazila: r.recipientUpazila || null,
        bloodGroup: r.bloodGroup,
        hospitalName: r.hospitalName,
        urgency: r.urgency ?? "normal",
        donationDate: r.donationDate,
        donationTime: r.donationTime,
      })),
  });
  const pins: RequestPin[] | undefined = query.data?.map(({ donationDate, donationTime, ...p }) => {
    const when = now === null ? "" : (countdownLabel(donationDate, donationTime, now)?.text ?? "");
    return {
      ...p,
      when,
      label: [p.bloodGroup, p.hospitalName, when].filter(Boolean).join(" · "),
      href: `/donation-requests/${p.id}`,
    };
  });
  // the same pins grouped for one dot per district, in the order the requests page lists them
  const byDistrict: Record<string, RequestPin[]> = {};
  for (const pin of pins ?? []) (byDistrict[pin.districtId] ??= []).push(pin);
  return { ...query, data: pins, byDistrict };
}

// ---------- blood drop origin ----------

export type { DropOrigin };

// where the drop starts for the chosen district: the nearest district with a donor of the group in play
// (hero group, else the focused request's group, else any). null while loading or with no district chosen
export function useDropOrigin({
  toId,
  heroGroup,
  requestGroup,
  region = defaultRegion,
}: {
  toId: string | null | undefined;
  heroGroup?: string | null;
  requestGroup?: string | null;
  region?: Pick<Region, "points">;
}): DropOrigin | null {
  const group = dropGroup(heroGroup, requestGroup);
  const coverage = useQuery({
    queryKey: ["stats", "coverage", group ?? undefined],
    queryFn: async () => (await endpoints.coverage(group ?? undefined)).data,
    enabled: Boolean(toId),
    staleTime: 60_000,
  });
  if (!toId || !coverage.data) return null;
  return dropOrigin(region, toId, donorsByDistrict(coverage.data), group);
}
