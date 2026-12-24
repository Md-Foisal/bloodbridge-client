"use client";

import Image from "next/image";
import { canOptimize } from "@/lib/own-photo";
import { useState } from "react";
import { useHydrated } from "./map/motion";

// the small facts of the hero. both parts keep their height while the numbers are on the way,
// so nothing below them moves when they arrive, and a part with no data is simply left out

interface LiveLineProps {
  critical: number | null;
  // "2h ago". empty until the browser clock is known, null when there is no donation yet
  ago: string | null;
}

// "● 3 critical requests now · last donation 2h ago"
export function LiveLine({ critical, ago }: LiveLineProps) {
  const parts: React.ReactNode[] = [];
  if (critical)
    parts.push(
      <span key="critical">
        <span className="text-foreground">
          {critical} critical {critical === 1 ? "request" : "requests"}
        </span>{" "}
        now
      </span>
    );
  if (ago) parts.push(<span key="ago">last donation {ago}</span>);

  return (
    <p className="eyebrow flex min-h-10 items-center gap-2.5 text-xs sm:min-h-5 sm:text-[0.8125rem]">
      {parts.length > 0 && (
        <>
          <span aria-hidden className="size-2 shrink-0 rounded-full bg-primary ring-4 ring-primary/20" />
          {/* each part brings its own leading dot; the row is shifted left by one dot slot and clipped,
              so a wrapped line never starts or ends with a stray "·" */}
          <span className="min-w-0 overflow-hidden">
            <span className="-ml-5 flex flex-wrap *:before:inline-block *:before:w-5 *:before:text-center *:before:content-['·'_/_'']">
              {parts}
            </span>
          </span>
        </>
      )}
    </p>
  );
}

interface DonorFacesProps {
  donors: number | null;
  // photo addresses, no names
  faces: string[];
}

// five round photos and "43 donors registered"
export function DonorFaces({ donors, faces }: DonorFacesProps) {
  const [broken, setBroken] = useState<string[]>([]);
  // photos only after hydration, so a dead link that fails before react is listening still gets dropped
  const hydrated = useHydrated();
  const shown = hydrated ? faces.filter((src) => !broken.includes(src)) : [];

  return (
    <p className="mt-6 flex min-h-[2.125rem] items-center gap-3.5 text-[0.9375rem] text-muted-foreground">
      {donors !== null && donors > 0 && (
        <>
          {shown.length > 0 && (
            <span aria-hidden className="flex">
              {shown.map((src) => (
                <Image
                  key={src}
                  src={src}
                  alt=""
                  width={34}
                  height={34}
                  className="-ml-2.5 size-[2.125rem] rounded-full border-2 border-background bg-muted object-cover first:ml-0"
                  unoptimized={!canOptimize(src)}
                  onError={() => setBroken((b) => [...b, src])}
                />
              ))}
            </span>
          )}
          <span>
            <span className="font-semibold text-foreground">
              {donors} {donors === 1 ? "donor" : "donors"}
            </span>{" "}
            registered
          </span>
        </>
      )}
    </p>
  );
}
