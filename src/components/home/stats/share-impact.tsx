"use client";

import { Check, Share2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { SITE_NAME } from "@/lib/site";
import { cn } from "@/lib/utils";
import type { BandView } from "./use-band-data";

interface Props {
  share: NonNullable<BandView["share"]>;
  // the line printed large on the card, the band's own title
  story: string;
  className?: string;
}

// the drawing code is asked for only when the button is used (or about to be), so the first load carries none of it
const loadCard = () => import("./impact-card");
const FAILED = "Could not make the card";

// "Share impact": draws the numbers as a picture. phones that can share a file open their share sheet,
// everything else saves the picture
export default function ShareImpact({ share, story, className }: Props) {
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState("");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const say = (text: string) => {
    setDone(text);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setDone(""), 2600);
  };

  async function onClick() {
    if (busy) return;
    setBusy(true);
    try {
      const { drawImpactCard } = await loadCard();
      const blob = await drawImpactCard(share, { name: SITE_NAME, story });
      const file = new File([blob], share.fileName, { type: "image/png" });
      const phone = window.matchMedia("(pointer: coarse)").matches;
      if (phone && navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], text: share.shareText, url: share.url });
          say("Shared");
          return;
        } catch (e) {
          // the visitor closed the sheet: nothing to say. anything else falls back to saving
          if (e instanceof DOMException && e.name === "AbortError") return;
        }
      }
      const href = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = href;
      a.download = share.fileName;
      document.body.append(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(href), 10_000);
      say("Card saved");
    } catch {
      say(FAILED);
    } finally {
      setBusy(false);
    }
  }

  const Icon = done && done !== FAILED ? Check : Share2;
  return (
    <>
      <button
        type="button"
        data-band-share
        onClick={onClick}
        onPointerEnter={() => void loadCard()}
        onFocus={() => void loadCard()}
        aria-busy={busy}
        className={cn(
          "-mx-2 inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-2 text-[0.8125rem] font-medium whitespace-nowrap text-muted-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
          className,
        )}
      >
        <Icon aria-hidden className="size-3.5" strokeWidth={1.75} />
        {done || "Share impact"}
      </button>
      <span role="status" className="sr-only">
        {done}
      </span>
    </>
  );
}
