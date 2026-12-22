"use client";

import { useSyncExternalStore } from "react";

// the current time, rounded down to the step, so every countdown on the page ticks together.
// null on the server and on the first paint, so the html never disagrees with the browser
export function useNow(step = 30_000) {
  return useSyncExternalStore(
    (notify) => {
      const id = setInterval(notify, Math.min(step, 15_000));
      return () => clearInterval(id);
    },
    () => Math.floor(Date.now() / step) * step,
    () => null,
  );
}
