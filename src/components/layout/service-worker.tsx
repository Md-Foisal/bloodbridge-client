"use client";

import { useEffect } from "react";
import { watchInstallOffer } from "@/lib/install-prompt";

// registers the service worker once the page is up and the browser is free, so it never slows the first load
export default function ServiceWorker() {
  useEffect(() => {
    const stop = watchInstallOffer();
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return stop;
    const register = () => navigator.serviceWorker.register("/sw.js").catch(() => {});
    const later = () => ("requestIdleCallback" in window ? window.requestIdleCallback(register, { timeout: 5000 }) : setTimeout(register, 3000));
    if (document.readyState === "complete") later();
    else window.addEventListener("load", later, { once: true });
    return stop;
  }, []);
  return null;
}
