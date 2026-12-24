"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const stories = [
  {
    tab: "Donor",
    name: "Mostafizur Rahman",
    photo: "/demo-avatars/mostafizur.rahman.webp",
    detail: "O− donor, 11 donations",
    quote:
      "I used to wait for a blood drive at work. Now a request shows up when someone close by needs my group, and I can be at the hospital within the hour.",
    path: ["Saw a request near me", "Confirmed I can donate", "Donated, status Done"],
    action: { label: "Become a donor", href: "/register" },
  },
  {
    tab: "Family",
    name: "Ayesha Siddiqua",
    photo: "/demo-avatars/ayesha.siddiqua.webp",
    detail: "Her father needed two units before surgery",
    quote:
      "We posted the request at night and expected to spend the next day on the phone. By morning two donors had confirmed, both from our side of town.",
    path: ["Posted a request", "Two donors confirmed", "Request done"],
    action: { label: "Post a request", href: "/dashboard/create-donation-request" },
  },
  {
    tab: "Volunteer",
    name: "Sourav Saha",
    photo: "/demo-avatars/sourav.saha.webp",
    detail: "Helps requests in his area find a donor",
    quote:
      "My part is small. I check new requests, make sure the details are complete, and keep the status right. Then the request can move to done.",
    path: ["Checked new requests", "Checked the details", "Updated the status"],
    action: { label: "See open requests", href: "/donation-requests" },
  },
];

// how long one story stays before the next, while nobody is reading or touching it
const DWELL_S = 8;
// after a tab, an arrow, a key or a swipe it waits this long with no new input, then moves on by itself again
const RESUME_MS = 15_000;
// a swipe this far sideways changes the story
const SWIPE_PX = 50;

// read straight from the browser and kept up to date: the page is static, so the first paint cannot know it
const REDUCE = "(prefers-reduced-motion: reduce)";
function useReduce() {
  return useSyncExternalStore(
    (notify) => {
      const q = window.matchMedia(REDUCE);
      q.addEventListener("change", notify);
      return () => q.removeEventListener("change", notify);
    },
    () => window.matchMedia(REDUCE).matches,
    // on the server: as if reduced, so nothing starts before the browser has said
    () => true,
  );
}

// three stories behind named tabs. it moves on by itself, slowly; a tab, an arrow or a swipe holds it for 15s;
// it waits while the pointer or the focus is in it and while the browser tab is hidden. never with reduced motion
export default function Stories() {
  const uid = useId();
  const reduce = useReduce();
  const [index, setIndex] = useState(0);
  // a tab, an arrow, a key or a swipe holds it; each new one starts the wait again (the number changes)
  const [held, setHeld] = useState(0);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [visible, setVisible] = useState(true);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const touch = useRef<number | null>(null);

  useEffect(() => {
    const on = () => setVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", on);
    return () => document.removeEventListener("visibilitychange", on);
  }, []);

  useEffect(() => {
    if (!held) return;
    const t = setTimeout(() => setHeld(0), RESUME_MS);
    return () => clearTimeout(t);
  }, [held]);

  const auto = !reduce && !held;
  const running = auto && !hover && !focus && visible;

  function pick(i: number, moveFocus = false) {
    const next = (i + stories.length) % stories.length;
    setHeld((h) => h + 1);
    setIndex(next);
    if (moveFocus) tabs.current[next]?.focus();
  }

  function onTabKey(e: React.KeyboardEvent) {
    const to: Record<string, number> = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: stories.length - 1 };
    if (!(e.key in to)) return;
    e.preventDefault();
    pick(to[e.key], true);
  }

  return (
    <div
      onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
      onPointerLeave={() => setHover(false)}
      // only keyboard focus holds it: after a click the focus stays on the tab, and that alone should not stop it
      onFocus={(e) => setFocus(e.target.matches(":focus-visible"))}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setFocus(false)}
      className="relative overflow-hidden rounded-xl border bg-card"
    >
      <div role="tablist" aria-label="Stories" onKeyDown={onTabKey} className="flex border-b px-3 sm:px-6 md:px-8">
        {stories.map((s, i) => {
          const on = i === index;
          return (
            <button
              key={s.tab}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              id={`${uid}-tab-${i}`}
              type="button"
              role="tab"
              aria-selected={on}
              aria-controls={`${uid}-panel-${i}`}
              tabIndex={on ? 0 : -1}
              onClick={() => pick(i)}
              className={cn(
                "relative px-3 py-3.5 text-sm font-semibold outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset motion-reduce:transition-none sm:px-4 sm:text-[0.9375rem]",
                on ? "text-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {s.tab}
              {/* under the open tab: a hairline that fills over the time this story stays, or a plain full line */}
              {on && (
                <span aria-hidden className="absolute inset-x-3 -bottom-px h-0.5 overflow-hidden rounded-full bg-border sm:inset-x-4">
                  <span
                    key={`${index}-${auto}`}
                    data-story-progress={auto ? "running" : "still"}
                    onAnimationEnd={() => {
                      if (window.matchMedia(REDUCE).matches) return;
                      setIndex((n) => (n + 1) % stories.length);
                    }}
                    className="story-fill block h-full origin-left bg-foreground"
                    style={
                      auto
                        ? { animation: `story-fill ${DWELL_S}s linear forwards`, animationPlayState: running ? "running" : "paused" }
                        : undefined
                    }
                  />
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* every story sits in the same cell, so the card is as tall as the longest and never jumps */}
      <div
        className="grid"
        onTouchStart={(e) => {
          touch.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          if (touch.current === null) return;
          const dx = e.changedTouches[0].clientX - touch.current;
          touch.current = null;
          if (Math.abs(dx) > SWIPE_PX) pick(index + (dx < 0 ? 1 : -1));
        }}
      >
        {stories.map((s, i) => {
          const on = i === index;
          return (
            <figure
              key={s.tab}
              id={`${uid}-panel-${i}`}
              role="tabpanel"
              aria-labelledby={`${uid}-tab-${i}`}
              aria-hidden={!on}
              inert={!on}
              className={cn(
                "grid gap-6 p-6 transition-opacity duration-300 [grid-area:1/1] motion-reduce:transition-none sm:p-10 md:grid-cols-[7rem_1fr] md:gap-x-10 md:p-10 lg:grid-cols-[7rem_1fr_15rem] lg:gap-x-12",
                on ? "opacity-100" : "invisible opacity-0",
              )}
            >
              <StoryFace name={s.name} photo={s.photo} />
              <div className="flex min-w-0 flex-col">
                <blockquote className="max-w-3xl text-[1.125rem] leading-[1.55] text-pretty md:text-[1.3125rem] md:leading-[1.5]">{s.quote}</blockquote>
                <figcaption className="mt-5">
                  <span className="block font-semibold">{s.name}</span>
                  <span className="block text-sm text-muted-foreground">{s.detail}</span>
                </figcaption>
                <div className="mt-6 lg:mt-auto lg:pt-6">
                  <Button asChild variant="outline">
                    <Link href={s.action.href}>
                      {s.action.label}
                      <ArrowRight aria-hidden data-icon="inline-end" />
                    </Link>
                  </Button>
                </div>
              </div>
              <Path key={on ? `on-${index}` : "off"} steps={s.path} play={on && !reduce} />
            </figure>
          );
        })}
      </div>

      {/* the arrows from before the tabs: one story back or on, which holds it for 15s like a tab.
          wide screens: in the empty corner under the path; narrower: a short row at the foot of the card */}
      <div className="-mt-2 flex justify-end gap-2 px-6 pb-6 sm:px-10 lg:absolute lg:right-10 lg:bottom-10 lg:m-0 lg:p-0">
        <Button type="button" variant="outline" size="icon" aria-label="Previous story" onClick={() => pick(index - 1)}>
          <ArrowLeft aria-hidden />
        </Button>
        <Button type="button" variant="outline" size="icon" aria-label="Next story" onClick={() => pick(index + 1)}>
          <ArrowRight aria-hidden />
        </Button>
      </div>
    </div>
  );
}

// the person's photo, round; their initials only if the photo can't load
function StoryFace({ name, photo }: { name: string; photo: string }) {
  const [broken, setBroken] = useState(false);
  if (broken) {
    return (
      <span
        aria-hidden
        className="font-heading flex size-20 items-center justify-center rounded-full border bg-muted text-2xl font-semibold text-muted-foreground md:size-28 md:text-3xl"
      >
        {name
          .split(" ")
          .map((w) => w[0])
          .join("")}
      </span>
    );
  }
  return (
    <Image
      src={photo}
      alt={name}
      width={112}
      height={112}
      sizes="(min-width: 768px) 112px, 80px"
      onError={() => setBroken(true)}
      className="size-20 rounded-full border bg-muted object-cover md:size-28"
    />
  );
}

// the story as three steps in the app, the same quiet line and dots as "How a request moves", in ink.
// the steps draw in one after another when the story opens
function Path({ steps, play }: { steps: string[]; play: boolean }) {
  return (
    <div className="min-w-0 border-t pt-5 md:col-span-2 md:col-start-2 lg:col-span-1 lg:col-start-3 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
      <p className="eyebrow">In the app</p>
      <ol className="relative mt-3 grid gap-2.5 lg:mt-4 lg:gap-5">
        <span aria-hidden className="absolute top-2 bottom-2 left-[5px] w-px bg-border" />
        {steps.map((step, i) => {
          const last = i === steps.length - 1;
          return (
            <motion.li
              key={step}
              initial={play ? { opacity: 0, y: 4 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: play ? 0.1 + i * 0.18 : 0, ease: "easeOut" }}
              className="relative flex items-start gap-3 pl-0 text-sm leading-snug lg:text-[0.9375rem]"
            >
              <span
                aria-hidden
                className={cn("relative mt-[0.2rem] size-[11px] shrink-0 rounded-full border-[1.5px]", last ? "border-foreground bg-foreground" : "border-foreground/60 bg-card")}
              />
              <span className={cn(last ? "font-semibold text-foreground" : "text-muted-foreground")}>{step}</span>
            </motion.li>
          );
        })}
      </ol>
    </div>
  );
}
