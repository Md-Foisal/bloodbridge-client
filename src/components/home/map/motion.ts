import { useSyncExternalStore } from "react";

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
