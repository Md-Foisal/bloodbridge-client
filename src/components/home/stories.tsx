"use client";

import Image from "next/image";
import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const stories = [
  {
    role: "Donor",
    name: "Daniel Okafor",
    detail: "O− donor, 11 donations",
    photo: "https://randomuser.me/api/portraits/men/32.jpg",
    quote:
      "I used to wait for a blood drive at work. Now a request shows up when someone close by needs my group, and I can be at the hospital within the hour. Most times it takes less of my day than a haircut.",
  },
  {
    role: "Patient's family",
    name: "Sara Lindqvist",
    detail: "Her father needed three units before surgery",
    photo: "https://randomuser.me/api/portraits/women/65.jpg",
    quote:
      "We posted the request at night and expected to spend the next day on the phone. By morning two donors had confirmed, both from our side of town. I still have their names saved. They did not know us at all.",
  },
  {
    role: "Volunteer",
    name: "Imran Chowdhury",
    detail: "Helps requests in his area find a donor",
    photo: "https://randomuser.me/api/portraits/men/75.jpg",
    quote:
      "My part is small. I check new requests, call the family to confirm the details, and make sure the status is right. When a request moves to done, that one line is the best thing I read all week.",
  },
];

// three stories on one track. it scrolls sideways with a swipe, the arrows,
// the dots or the arrow keys, and it never moves by itself
export default function Stories() {
  const track = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);

  // the slide that fills the track is the current one
  useEffect(() => {
    const el = track.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const seen = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setIndex(Number((entry.target as HTMLElement).dataset.index));
        }
      },
      { root: el, threshold: 0.6 },
    );
    for (const slide of el.children) seen.observe(slide);
    return () => seen.disconnect();
  }, []);

  function show(i: number) {
    const el = track.current;
    if (!el) return;
    const next = Math.max(0, Math.min(stories.length - 1, i));
    el.scrollTo({ left: el.clientWidth * next, behavior: reduce ? "auto" : "smooth" });
  }

  function onKey(e: React.KeyboardEvent) {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    show(index + (e.key === "ArrowRight" ? 1 : -1));
  }

  return (
    <div role="group" aria-roledescription="carousel" aria-label="Stories">
      <div
        ref={track}
        tabIndex={0}
        role="group"
        aria-label="Story slides, use the left and right arrow keys"
        onKeyDown={onKey}
        className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-xl border bg-background outline-none [scrollbar-width:none] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card [&::-webkit-scrollbar]:hidden"
      >
        {stories.map((s, i) => (
          <figure
            key={s.name}
            data-index={i}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${stories.length}: ${s.role}`}
            className="grid w-full shrink-0 snap-center gap-6 p-6 sm:p-10 md:grid-cols-[8rem_1fr] md:items-start md:gap-10 md:p-12"
          >
            <Image
              src={s.photo}
              alt=""
              width={128}
              height={128}
              className="size-24 rounded-xl border bg-muted object-cover md:size-32"
            />
            <div className="min-w-0">
              <p className="eyebrow">
                <span className="text-primary">{i + 1}</span> {s.role}
              </p>
              <blockquote className="mt-4 max-w-3xl text-[1.1875rem] leading-[1.55] text-pretty md:text-[1.375rem] md:leading-[1.5]">
                {s.quote}
              </blockquote>
              <figcaption className="mt-6">
                <span className="block font-semibold">{s.name}</span>
                <span className="block text-sm text-muted-foreground">{s.detail}</span>
              </figcaption>
            </div>
          </figure>
        ))}
      </div>

      <div className="mt-5 flex items-center justify-between gap-4">
        <div className="flex items-center">
          {stories.map((s, i) => (
            <button
              key={s.name}
              type="button"
              aria-label={`Show story ${i + 1}, ${s.role}`}
              aria-current={i === index ? "true" : undefined}
              onClick={() => show(i)}
              className="flex size-7 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className={cn("h-2 rounded-full transition-[width,background-color] duration-200", i === index ? "w-6 bg-foreground" : "w-2 bg-input")} />
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <Button type="button" variant="outline" size="icon" aria-label="Previous story" disabled={index === 0} onClick={() => show(index - 1)}>
            <ArrowLeft aria-hidden />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Next story"
            disabled={index === stories.length - 1}
            onClick={() => show(index + 1)}
          >
            <ArrowRight aria-hidden />
          </Button>
        </div>
      </div>
    </div>
  );
}
