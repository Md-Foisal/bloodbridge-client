import { useEffect, useLayoutEffect, useSyncExternalStore } from "react";

// timing of the three lines to the nearest places, in seconds. the panel next to the map uses the same numbers
export const LINE_START = 0.15;
export const LINE_GAP = 0.32;
export const LINE_DRAW = 0.6;

const noop = () => () => {};

// false on the server and on the first browser render, true after that.
// animations that start from "hidden" only run once this is true, so the
// page the server sends is always complete
export function useHydrated() {
  return useSyncExternalStore(noop, () => true, () => false);
}

// the opening draw of the hero map, in seconds: the outline draws, the land rises, the red glows light one by one
export const OPEN_TIME = 1.5;
// lines, rings and names wait this long while the opening plays
export const OPEN_WAIT = 1.2;

const OPEN_KEY = "hero-map-opened";
// decided once in the browser: true for the first visit of this tab's session, never with reduced motion
let opening: boolean | null = null;
const watchers = new Set<() => void>();

function watchOpening(notify: () => void) {
  watchers.add(notify);
  return () => {
    watchers.delete(notify);
  };
}

function readOpening() {
  if (opening === null) {
    opening = false;
    try {
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && !window.sessionStorage.getItem(OPEN_KEY)) {
        window.sessionStorage.setItem(OPEN_KEY, "1");
        opening = true;
      }
    } catch {
      // no storage: no opening
    }
  }
  return opening;
}

// true while the opening plays. false on the server, so the html is always the finished map
export function useOpening() {
  const on = useSyncExternalStore(watchOpening, readOpening, () => false);
  // the map was held hidden by the "map-first" mark from the hero's inline script. once the opening
  // classes are in the page (or there is no opening after all) the mark goes, before the next paint
  // (the hydration pass always says false, so it waits for the render where the opening really starts)
  useLayoutEffect(() => {
    if (on || !readOpening()) document.documentElement.classList.remove("map-first");
  }, [on]);
  useEffect(() => {
    if (!on) return;
    const timer = window.setTimeout(() => {
      opening = false;
      watchers.forEach((notify) => notify());
    }, (OPEN_TIME + 0.6) * 1000);
    return () => window.clearTimeout(timer);
  }, [on]);
  return on;
}
