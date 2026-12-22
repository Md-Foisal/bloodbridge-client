"use client";

import { useState } from "react";
import { BLOOD_GROUPS, type BloodGroup } from "@/lib/constants";
import { cn } from "@/lib/utils";
import Reveal from "./reveal";
import { Section, SectionHeading } from "./section";

// shown as two rows: positive on top, negative below
const ORDER: BloodGroup[] = ["O+", "A+", "B+", "AB+", "O-", "A-", "B-", "AB-"];

const abo = (g: BloodGroup) => g.replace(/[+-]/, "");
const positive = (g: BloodGroup) => g.endsWith("+");
// a real minus sign reads better than a hyphen
const show = (g: BloodGroup) => g.replace("-", "−");

// red cell rule: the receiver must have every antigen the donor has (A, B and Rh)
function canGive(donor: BloodGroup, receiver: BloodGroup) {
  const letters = abo(donor) === "O" ? [] : abo(donor).split("");
  const aboOk = letters.every((l) => abo(receiver).includes(l));
  return aboOk && (!positive(donor) || positive(receiver));
}

const swatch: Record<string, string> = {
  O: "bg-group-o",
  A: "bg-group-a",
  B: "bg-group-b",
  AB: "bg-group-ab",
};

export default function Compatibility() {
  const [mine, setMine] = useState<BloodGroup>("A-");
  const receivers = ORDER.filter((g) => canGive(mine, g));
  const donors = ORDER.filter((g) => canGive(g, mine));

  return (
    <Section labelledBy="compat-title">
      <div className="grid items-start gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div>
          <SectionHeading id="compat-title" title="Who can receive your blood">
            There are {BLOOD_GROUPS.length} groups. Pick yours and the grid shows which of them can receive red cells
            from you.
          </SectionHeading>
          <p aria-live="polite" className="mt-6 max-w-xl border-l-2 border-primary pl-4 text-[1.0625rem] leading-relaxed">
            <strong className="font-semibold">{show(mine)}</strong> can give to {receivers.length} of the{" "}
            {ORDER.length} groups: {receivers.map(show).join(", ")}. It can receive from {donors.map(show).join(", ")}.
          </p>
          <p className="mt-4 max-w-xl text-sm text-muted-foreground">
            This is the general red cell rule. The hospital always cross-matches before a transfusion.
          </p>
        </div>

        <Reveal>
          <div role="group" aria-label="Choose your blood group" className="grid grid-cols-4 gap-2.5 sm:gap-3.5">
            {ORDER.map((g) => {
              const me = g === mine;
              const to = !me && receivers.includes(g);
              return (
                <button
                  key={g}
                  type="button"
                  aria-pressed={me}
                  onClick={() => setMine(g)}
                  className={cn(
                    "relative flex aspect-square flex-col items-center justify-center rounded-xl border bg-card transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    !me && !to && "text-muted-foreground hover:border-foreground hover:text-foreground",
                    to && "border-primary bg-primary/10",
                    me && "border-primary bg-primary text-primary-foreground",
                  )}
                >
                  <span
                    aria-hidden
                    className={cn("absolute top-2 left-2 size-3 rounded-[3px] border border-foreground/70 sm:top-3 sm:left-3 sm:size-3.5", swatch[abo(g)])}
                  />
                  <span className="text-2xl leading-none font-bold tracking-tight sm:text-4xl">{show(g)}</span>
                  <span className="absolute bottom-2 text-[0.625rem] font-semibold tracking-[0.08em] uppercase sm:bottom-3 sm:text-xs">
                    {me ? "You" : to ? "Can receive" : <span className="sr-only">cannot receive</span>}
                  </span>
                </button>
              );
            })}
          </div>
          <ul aria-label="Colour key" className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
            {Object.keys(swatch).map((type) => (
              <li key={type} className="flex items-center gap-2">
                <span aria-hidden className={cn("size-3 rounded-[3px] border border-foreground/70", swatch[type])} />
                Type {type}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </Section>
  );
}
