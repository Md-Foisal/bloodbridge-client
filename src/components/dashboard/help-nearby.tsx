"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { ApiError, endpoints } from "@/lib/api";
import { bagsLabel, bagsLeft, forMeNote } from "@/lib/for-me";
import { formatDate, formatTime } from "@/lib/format";

// "Requests you can help": open requests this donor's blood can go to, nearest first
export default function HelpNearby() {
  const q = useQuery({
    queryKey: ["requests", "for-me"],
    queryFn: async () => await endpoints.requestsForMe(),
    staleTime: 60_000,
    retry: (n, err) => !(err instanceof ApiError && err.status < 500) && n < 2,
  });
  // a section that can't load stays out of the way; the rest of the page is what matters
  if (q.isPending || q.isError) return null;

  const rows = q.data.data ?? [];
  const note = forMeNote(q.data.meta);

  return (
    <section aria-labelledby="help-title" className="mt-10">
      <h2 id="help-title" className="heading-card">
        Requests you can help
      </h2>
      {note ? (
        <p className="mt-1.5 text-[0.9375rem] text-muted-foreground">{note}</p>
      ) : rows.length === 0 ? (
        <p className="mt-1.5 text-[0.9375rem] text-muted-foreground">No open requests match your blood group right now. We&apos;ll show them here when they come in.</p>
      ) : (
        <>
          <p className="mt-1 text-[0.9375rem] text-muted-foreground">Open requests your blood group can give to. Your own district comes first.</p>
          <ul className="mt-4 divide-y overflow-hidden rounded-xl border bg-card">
            {rows.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3.5 sm:flex-nowrap sm:px-5">
                <span
                  aria-label={`Blood group ${r.bloodGroup}`}
                  className="flex size-11 shrink-0 items-center justify-center rounded-full border text-[0.9375rem] font-semibold"
                >
                  {r.bloodGroup.replace("-", "−")}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">
                    {r.hospitalName}, {r.recipientDistrict}
                  </span>
                  <span className="block text-sm text-muted-foreground">
                    {formatDate(r.donationDate)}, {formatTime(r.donationTime)} · <span className="whitespace-nowrap">{bagsLabel(bagsLeft(r))}</span>
                  </span>
                </span>
                <Link
                  href={`/donation-requests/${r.id}`}
                  className="inline-flex shrink-0 items-center gap-1 text-sm font-medium underline-offset-4 hover:underline"
                  aria-label={`View the request at ${r.hospitalName}`}
                >
                  View <ArrowRight className="size-3.5" />
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
