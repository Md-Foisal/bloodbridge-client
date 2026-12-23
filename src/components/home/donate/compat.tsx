"use client";

import { BLOOD_GROUPS, type BloodGroup } from "@/lib/constants";
import { cn } from "@/lib/utils";

// shown as two rows: positive on top, negative below
export const ORDER: BloodGroup[] = ["O+", "A+", "B+", "AB+", "O-", "A-", "B-", "AB-"];

const abo = (g: BloodGroup) => g.replace(/[+-]/, "");
const positive = (g: BloodGroup) => g.endsWith("+");
// a real minus sign reads better than a hyphen
export const show = (g: BloodGroup) => g.replace("-", "−");

// red cell rule: the receiver must have every antigen the donor has (A, B and Rh)
export function canGive(donor: BloodGroup, receiver: BloodGroup) {
  const letters = abo(donor) === "O" ? [] : abo(donor).split("");
  const aboOk = letters.every((l) => abo(receiver).includes(l));
  return aboOk && (!positive(donor) || positive(receiver));
}

export const receiversOf = (g: BloodGroup) => ORDER.filter((r) => canGive(g, r));
export const donorsOf = (g: BloodGroup) => ORDER.filter((d) => canGive(d, g));

const swatch: Record<string, string> = {
  O: "bg-group-o",
  A: "bg-group-a",
  B: "bg-group-b",
  AB: "bg-group-ab",
};

export const GROUP_COUNT = BLOOD_GROUPS.length;

// the eight groups as tiles. "pick" makes them buttons that choose your group (the "Who can I give to?" tab);
// without it they only show the answer (the quiz result), smaller and quiet
export function CompatGrid({ mine, onPick, compact = false }: { mine: BloodGroup; onPick?: (g: BloodGroup) => void; compact?: boolean }) {
  const receivers = receiversOf(mine);
  return (
    <div
      role={onPick ? "group" : "list"}
      aria-label={onPick ? "Choose your blood group" : `Groups ${show(mine)} can give to`}
      className={cn("grid grid-cols-4", compact ? "gap-1.5 sm:gap-2" : "gap-2 sm:gap-3")}
    >
      {ORDER.map((g) => {
        const me = g === mine;
        const to = !me && receivers.includes(g);
        const tile = cn(
          "relative flex flex-col items-center justify-center rounded-xl border bg-card transition-colors duration-150",
          compact ? "h-14 rounded-lg" : "aspect-[1.2]",
          !me && !to && "text-muted-foreground",
          to && "border-primary bg-primary/10 text-foreground",
          me && "border-primary bg-primary text-primary-foreground",
        );
        const inner = (
          <>
            {!compact && (
              <span aria-hidden className={cn("absolute top-2 left-2 size-3 rounded-[3px] border border-foreground/70 sm:size-3.5", swatch[abo(g)])} />
            )}
            <span className={cn("leading-none font-bold tracking-tight", compact ? "text-lg" : "text-2xl sm:text-3xl")}>{show(g)}</span>
            <span className={cn("font-semibold tracking-[0.08em] uppercase", compact ? "mt-1 text-[0.5625rem]" : "absolute bottom-2 text-[0.625rem] sm:text-[0.6875rem]")}>
              {me ? "You" : to && !compact ? "Can receive" : <span className="sr-only">{to ? "can receive" : "cannot receive"}</span>}
            </span>
          </>
        );
        return onPick ? (
          <button
            key={g}
            type="button"
            aria-pressed={me}
            onClick={() => onPick(g)}
            className={cn(
              tile,
              "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
              !me && !to && "hover:border-foreground hover:text-foreground",
            )}
          >
            {inner}
          </button>
        ) : (
          <div key={g} role="listitem" className={tile}>
            {inner}
          </div>
        );
      })}
    </div>
  );
}

export function ColourKey() {
  return (
    <ul aria-label="Colour key" className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
      {Object.keys(swatch).map((type) => (
        <li key={type} className="flex items-center gap-1.5">
          <span aria-hidden className={cn("size-3 rounded-[3px] border border-foreground/70", swatch[type])} />
          Type {type}
        </li>
      ))}
    </ul>
  );
}
