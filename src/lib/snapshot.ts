import { useSyncExternalStore } from "react";

// the last dashboard numbers, kept in this browser so the overview shows real figures at once
// and refreshes behind them. one key per user, all cleared on logout

const PREFIX = "dash:";

export const snapshotKey = (userId: string, name: string) => `${PREFIX}${userId}:${name}`;

export function saveSnapshot(key: string, data: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify({ at: Date.now(), data }));
  } catch {
    // storage full or blocked: the page just loads the normal way next time
  }
}

export function clearSnapshots() {
  try {
    for (const k of Object.keys(window.localStorage)) if (k.startsWith(PREFIX)) window.localStorage.removeItem(k);
  } catch {
    // nothing stored
  }
}

const read = (key: string) => {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};
const noop = () => () => {};

// parse once per stored string, so the same snapshot keeps the same object
const parsed = new Map<string, unknown>();
export function parseSnapshot<T>(raw: string | null, maxAgeMs = 7 * 86_400_000): T | undefined {
  if (!raw) return undefined;
  if (parsed.has(raw)) return parsed.get(raw) as T | undefined;
  let out: T | undefined;
  try {
    const v = JSON.parse(raw) as { at?: number; data?: T };
    out = typeof v?.at === "number" && Date.now() - v.at < maxAgeMs ? v.data : undefined;
  } catch {
    out = undefined;
  }
  parsed.set(raw, out);
  return out;
}

// the stored snapshot, undefined on the server and on the first paint of hydration so the markup matches
export function useSnapshot<T>(key: string) {
  const raw = useSyncExternalStore(noop, () => read(key), () => null);
  return parseSnapshot<T>(raw);
}
