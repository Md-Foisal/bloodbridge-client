"use client";

import { useSyncExternalStore } from "react";

// the browser's "add to home screen" offer, kept until the user asks for it from the menu. no popup of our own
type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

let offer: InstallEvent | null = null;
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((l) => l());

export function watchInstallOffer() {
  const keep = (e: Event) => {
    e.preventDefault();
    offer = e as InstallEvent;
    tell();
  };
  const done = () => {
    offer = null;
    tell();
  };
  window.addEventListener("beforeinstallprompt", keep);
  window.addEventListener("appinstalled", done);
  return () => {
    window.removeEventListener("beforeinstallprompt", keep);
    window.removeEventListener("appinstalled", done);
  };
}

export function useInstallOffer() {
  const available = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => offer !== null,
    () => false,
  );
  return {
    available,
    install: async () => {
      if (!offer) return;
      await offer.prompt();
      await offer.userChoice.catch(() => null);
      offer = null;
      tell();
    },
  };
}
