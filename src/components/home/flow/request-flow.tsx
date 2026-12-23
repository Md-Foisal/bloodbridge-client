"use client";

import { AnimatePresence, motion, useInView, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { ArrowDown, Clock } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import RangeSwitch from "../stats/range-switch";
import SampleCard from "./sample-card";
import { FLOW_STEPS, useFlowData, type FlowViewer } from "./use-flow-data";

const STEP_MS = 2500;
// how long the drop takes from one step to the next; the red line fills behind it in the same time
const TRAVEL_S = 0.6;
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
      {/* the clock only marks a duration; a share like "29% end canceled" stands as plain text */}
      {/^Usually /.test(text) && <Clock aria-hidden className="mt-[0.1875rem] size-3 shrink-0 text-muted-foreground" />}
      {text}
    </p>
  );
}

// a small blood drop, the section's one red with the line it fills
function Drop() {
  return (
    <svg viewBox="0 0 16 20" aria-hidden className="block h-[24px] w-[19px] drop-shadow-[0_1px_1px_rgb(0_0_0/0.18)]">
      <path d="M8 1C8 1 2 8.2 2 12.6A6 6 0 0 0 14 12.6C14 8.2 8 1 8 1Z" className="fill-primary stroke-card" strokeWidth={1.5} />
    </svg>
  );
}

// the example card, the three steps on one line that fills red behind a travelling drop, who sees what, and the grey way out.
// one step for everything: the scroll moves it (from lg), play moves it on a timer, a click on a step jumps to it
export default function RequestFlow() {
  const flow = useFlowData();
  const [viewer, setViewer] = useState<FlowViewer>(flow.defaultViewer);
  const [step, setStep] = useState(0);
  // null until the visitor presses the button: phones play by themselves, wide screens follow the scroll
  const [choice, setChoice] = useState<boolean | null>(null);
  // the "scroll to follow" hint goes once the request has moved, and stays gone for this visit
  const [moved, setMoved] = useState(false);
  const lastScrolled = useRef(0);
  const wide = useSyncExternalStore(watchWide, isWide, () => false);
  const playing = choice ?? !wide;
  const go = (next: number) => {
    setStep(next);
    if (next > 0) setMoved(true);
  };
  const ready = useSyncExternalStore(never, () => true, () => false);
  const reduce = useReducedMotion();
  // reduced motion: all three statuses side by side, the whole line drawn, nothing tied to time or scroll
  const still = ready && !!reduce;

  const box = useRef<HTMLDivElement>(null);
  const inView = useInView(box, { amount: 0.3 });
  // starts once the whole section is on screen and ends a short scroll later; the page itself is never held.
  // from lg a scroll that crosses into another third moves the step, whether it is playing or not
  const { scrollYProgress } = useScroll({ target: box, offset: ["start 430px", "start -50px"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const next = stepAt(v);
    if (!wide || next === lastScrolled.current) return;
    lastScrolled.current = next;
    go(next);
  });

  useEffect(() => {
    if (!playing || still || !inView) return;
    const t = setInterval(() => {
      setStep((a) => (a + 1) % FLOW_STEPS.length);
      setMoved(true);
    }, STEP_MS);
    return () => clearInterval(t);
  }, [playing, still, inView]);

  const active = step;
  const at = still ? FLOW_STEPS.length - 1 : active;
  const firstOut = FLOW_STEPS.findIndex((s) => flow.cancel.from.includes(s.key));

  return (
    <div ref={box} data-flow className="mt-10 grid gap-8 lg:grid-cols-[20rem_minmax(0,1fr)] lg:gap-12 xl:grid-cols-[22rem_minmax(0,1fr)] xl:gap-16">
      <div className="w-full max-w-md lg:sticky lg:top-24 lg:self-start">
        <SampleCard at={active} still={still} playing={playing} onToggle={() => setChoice(!playing)} />
        {/* wide screens, once: the card answers to the scroll */}
        <AnimatePresence initial={false}>
          {wide && !still && !moved && !playing && (
            <motion.p
              key="hint"
              data-flow-hint
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.3 } }}
              className="mt-4 flex items-center gap-2 text-sm text-muted-foreground"
            >
              <motion.span aria-hidden animate={{ y: [0, 3, 0] }} transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }} className="inline-flex">
                <ArrowDown className="size-4" />
              </motion.span>
              Scroll to follow the request, or press play
            </motion.p>
          )}
        </AnimatePresence>
      </div>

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
                        "absolute inset-0 origin-top bg-primary transition-transform duration-[600ms] ease-in-out motion-reduce:transition-none md:origin-left",
                        i < at ? "scale-100" : "scale-y-0 md:scale-x-0 md:scale-y-100",
                      )}
                    />
                  </span>
                )}
                {/* the grey way out to "Canceled". phones: beside the line. wide screens: one short drop in the gap before step 2 */}
                {i === firstOut && (
                  <span aria-hidden data-flow-cancel-drop className={cn(dash, "top-[8px] -bottom-[18px] right-[10px] hidden border-l md:block")} />
                )}
                {out ? (
                  <>
                    <span aria-hidden className={cn(dash, "left-[4px] w-[10px] border-t md:hidden", "top-[10px]")} />
                    <span aria-hidden className={cn(dash, "bottom-0 left-[4px] border-l md:hidden", i === firstOut ? "top-[10px]" : "top-0")} />
                  </>
                ) : (
                  i > firstOut && firstOut >= 0 && <span aria-hidden className={cn(dash, "top-0 bottom-0 left-[4px] border-l md:hidden")} />
                )}
                <span
                  aria-hidden
                  className={cn(
                    "absolute top-[3px] left-[14px] size-3.5 rounded-full border-2 transition-colors duration-300 motion-reduce:transition-none md:top-0 md:left-0",
                    i <= at ? "border-foreground bg-foreground" : "border-muted-foreground/50 bg-card",
                  )}
                />
                {/* the drop rides from step to step; motion carries it between the dots */}
                {!still && i === at && (
                  <motion.span
                    layoutId="flow-drop"
                    data-flow-drop
                    aria-hidden
                    transition={{ duration: reduce ? 0 : TRAVEL_S, ease: "easeInOut" }}
                    className="absolute top-[-8px] left-[11px] z-[2] md:top-[-12px] md:left-[-2.5px]"
                  >
                    <Drop />
                  </motion.span>
                )}
                {/* the whole step is a button that shows it on the card */}
                {!still && (
                  <button
                    type="button"
                    onClick={() => go(i)}
                    aria-label={`Show step ${i + 1}, ${step.status}, on the example`}
                    aria-pressed={i === at}
                    className="absolute inset-0 z-[1] cursor-pointer rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring md:-top-3"
                  />
                )}
                <p className={cn("eyebrow transition-colors duration-300", i === at && !still && "text-foreground")}>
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

        {/* where the grey line ends: the phone keeps it beside the steps; wide screens read it as a quiet footnote */}
        {firstOut >= 0 && (
          <div data-flow-cancel>
            <div className="relative pl-11 md:hidden">
              <span aria-hidden className={cn(dash, "top-0 left-[4px] h-[10px] border-l")} />
              <span aria-hidden className={cn(dash, "top-[10px] left-[4px] w-[10px] border-t")} />
              <span aria-hidden className="absolute top-[3px] left-[14px] size-3.5 rounded-full border-2 border-muted-foreground/50 bg-card" />
              <p className="eyebrow">Canceled</p>
              <p className="mt-1.5 max-w-xl text-[0.9375rem] leading-normal text-muted-foreground">{flow.cancel.line}</p>
              <Timing text={flow.timing.canceled} />
            </div>
            <div className="hidden md:grid md:grid-cols-3">
              {/* the ring sits on the end of the drop, in the gap between step 1 and step 2 */}
              <span aria-hidden className="relative mt-[18px] h-3">
                <span className="absolute top-0 right-[5px] size-[11px] rounded-full border-[1.5px] border-muted-foreground/45 bg-card" />
              </span>
              <div className="col-span-2 mt-[14px] pl-1.5 text-[0.8125rem] leading-snug text-muted-foreground">
                <p>
                  <span className="font-semibold text-foreground/80">Canceled.</span> {flow.cancel.line}
                </p>
                <Timing text={flow.timing.canceled} />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
