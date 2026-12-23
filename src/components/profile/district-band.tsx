import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { SoftLand, useDistrictOpen } from "./soft-land";

// the country in the soft land look with the member's own district raised and marked (red only when it has an open request)
export default function DistrictBand({
  districtId,
  district,
  upazila,
  className,
}: {
  districtId: string | null;
  district: string | null;
  upazila: string | null;
  className?: string;
}) {
  const open = useDistrictOpen(districtId);
  return (
    <section aria-labelledby="district-title" className={cn("flex items-center gap-5 rounded-xl border bg-card p-5 sm:p-6", className)}>
      <SoftLand districtId={districtId} open={open} dot={15} className="h-auto w-24 shrink-0" />
      <div className="min-w-0">
        <p className="eyebrow text-[0.75rem]">Your area</p>
        <h2 id="district-title" className="mt-1.5 text-[1.0625rem] leading-snug font-semibold tracking-tight">
          {district ? [upazila, district].filter(Boolean).join(", ") : "No district set"}
        </h2>
        <p className="mt-1 text-sm leading-normal text-muted-foreground">
          {district
            ? `Your district is the raised one${open ? ", marked red: it has an open request now" : ""}. Requesters who search in ${district} see you first.`
            : "Set your district so requesters nearby can find you."}
        </p>
        <Link href="/donation-requests" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline">
          Open requests <ArrowRight className="size-3.5" aria-hidden />
        </Link>
      </div>
    </section>
  );
}
