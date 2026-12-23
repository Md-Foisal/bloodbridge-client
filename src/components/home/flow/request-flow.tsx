"use client";

import { AnimatePresence, motion, useInView, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { Clock } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import RangeSwitch from "../stats/range-switch";
import SampleCard from "./sample-card";
import { FLOW_STEPS, useFlowData, type FlowViewer } from "./use-flow-data";

const STEP_MS = 2500;
const dash = "pointer-events-none absolute border-dashed border-muted-foreground/45";

// 0, 1 or 2 from how far the page has scrolled through the section
const stepAt = (progress: number) => (progress < 1 / 3 ? 0 : progress < 2 / 3 ? 1 : 2);

const WIDE = "(min-width: 1024px)";
const isWide = () => window.matchMedia(WIDE).matches;
function watchWide(change: () => void) {
  const mq = window.matchMedia(WIDE);
  mq.addEventListener("change", change);
  return () => mq.removeEventListener("change", change);
}
const never = () => () => {};

function Timing({ text }: { text: string | null }) {
  if (!text) return null;
  return (
    <p data-flow-timing className="mt-2.5 flex items-start gap-1.5 text-[0.8125rem] leading-snug font-medium tabular-nums">
      <Clock aria-hidden className="mt-[0.1875rem] size-3 shrink-0 text-muted-foreground" />
      {text}
    </p>
  );
}

// the example card, the three steps on one line that fills red, who sees what, and the grey way out
export default function RequestFlow() {
  const flow = useFlowData();
  const [viewer, setViewer] = useState<FlowViewer>(flow.defaultViewer);
  // below lg the card plays by itself; from lg it follows the scroll
  const [played, setPlayed] = useState(0);
  const [scrolled, setScrolled] = useState(0);
  const [paused, setPaused] = useState(false);
  const wide = useSyncExternalStore(watchWide, isWide, () => false);
  const ready = useSyncExternalStore(never, () => true, () => false);
  const reduce = useReducedMotion();
  // reduced motion: all three statuses side by side, the whole line drawn, nothing tied to time or scroll
  const still = ready && !!reduce;

  const box = useRef<HTMLDivElement>(null);
  const inView = useInView(box, { amount: 0.3 });
  // starts once the whole section is on screen and ends a short scroll later; the page itself is never held
  const { scrollYProgress } = useScroll({ target: box, offset: ["start 430px", "start -50px"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => setScrolled(stepAt(v)));

  useEffect(() => {
    if (wide || still || paused || !inView) return;
    const t = setInterval(() => setPlayed((a) => (a + 1) % FLOW_STEPS.length), STEP_MS);
    return () => clearInterval(t);
  }, [wide, still, paused, inView]);

  const active = wide ? scrolled : played;
  const at = still ? FLOW_STEPS.length - 1 : active;
  const firstOut = FLOW_STEPS.findIndex((s) => flow.cancel.from.includes(s.key));

  return (
    <div ref={box} data-flow className="mt-10 grid gap-8 lg:grid-cols-[20rem_minmax(0,1fr)] lg:gap-12 xl:grid-cols-[22rem_minmax(0,1fr)] xl:gap-16">
      <SampleCard
        at={active}
        still={still}
        playing={!paused}
        onToggle={() => !wide && setPaused((p) => !p)}
        className="w-full max-w-md lg:sticky lg:top-24 lg:self-start"
      />

      <div className="min-w-0">
        <div className="flex items-center gap-3">
          <span className="eyebrow">Seen by</span>
          <RangeSwitch value={viewer} options={flow.viewers} onChange={setViewer} label="Show what each person sees" />
        </div>

        <ol data-flow-steps className="mt-7 md:grid md:grid-cols-3 md:grid-rows-[repeat(4,auto)]">
          {FLOW_STEPS.map((step, i) => {
            const out = flow.cancel.from.includes(step.key);
            return (
              <li
                key={step.key}
                data-flow-step={step.key}
                aria-current={!still && i === at ? "step" : undefined}
                className="relative pb-7 pl-11 md:row-span-4 md:grid md:grid-rows-subgrid md:pt-8 md:pr-5 md:pb-6 md:pl-6"
              >
                {/* the line to the next step: grey, and red once the request has passed it */}
                {i < FLOW_STEPS.length - 1 && (
                  <span aria-hidden className="absolute top-[10px] -bottom-[10px] left-[20px] w-0.5 overflow-hidden bg-border md:top-[6px] md:-right-[7px] md:bottom-auto md:left-[7px] md:h-0.5 md:w-auto">
                    <span
                      data-flow-fill={i < at}
                      className={cn(
                        "absolute inset-0 origin-top bg-primary transition-transform duration-500 ease-out motion-reduce:transition-none md:origin-left",
                        i < at ? "scale-100" : "scale-y-0 md:scale-x-0 md:scale-y-100",
                      )}
                    />
                  </span>
                )}
                {/* the grey way out to "Canceled": beside the line on phones, dropping from the dot on wide screens */}
                {out ? (
                  <>
                    <span aria-hidden className={cn(dash, "left-[4px] w-[10px] border-t md:hidden", "top-[10px]")} />
                    <span aria-hidden className={cn(dash, "bottom-0 left-[4px] border-l md:top-[14px] md:left-[7px]", i === firstOut ? "top-[10px]" : "top-0")} />
                  </>
                ) : (
                  i > firstOut && firstOut >= 0 && <span aria-hidden className={cn(dash, "top-0 bottom-0 left-[4px] border-l md:hidden")} />
                )}
                <span
                  aria-hidden
                  className={cn(
                    "absolute top-[3px] left-[14px] size-3.5 rounded-full border-2 transition-colors duration-300 md:top-0 md:left-0",
                    i < at ? "border-primary bg-card" : i === at ? "border-primary bg-primary" : "border-muted-foreground/50 bg-card",
                  )}
                />
                <p className={cn("eyebrow transition-colors", i === at && !still && "text-foreground")}>
                  <span className="tabular-nums">{i + 1}</span> {step.status}
                </p>
                <h3 className="heading-card mt-2">{step.title}</h3>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.p
                    key={viewer}
                    data-flow-line
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: reduce ? 0 : 0.14 }}
                    className="reveal mt-2 text-[0.9375rem] leading-normal text-muted-foreground"
                  >
                    {flow.lines[step.key][viewer]}
                  </motion.p>
                </AnimatePresence>
                <div>
                  <Timing text={flow.timing[step.key]} />
                </div>
              </li>
            );
          })}
        </ol>

        {/* where the grey line ends. on wide screens it runs under step 1 and meets step 2's drop at the ring */}
        {firstOut >= 0 && (
          <div data-flow-cancel className="md:grid md:grid-cols-3">
            <span aria-hidden className="ml-[7px] hidden h-[10px] rounded-bl-md border-b border-l border-dashed border-muted-foreground/45 md:block" />
            <div className="relative pl-11 md:col-span-2 md:pl-6">
              <span aria-hidden className={cn(dash, "top-0 left-[4px] h-[10px] border-l md:left-[7px] md:h-[3px]")} />
              <span aria-hidden className={cn(dash, "top-[10px] left-[4px] w-[10px] border-t md:hidden")} />
              <span aria-hidden className="absolute top-[3px] left-[14px] size-3.5 rounded-full border-2 border-muted-foreground/50 bg-card md:left-0" />
              <p className="eyebrow">Canceled</p>
              <p className="mt-1.5 max-w-xl text-[0.9375rem] leading-normal text-muted-foreground">{flow.cancel.line}</p>
              <Timing text={flow.timing.canceled} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
