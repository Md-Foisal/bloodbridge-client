"use client";

import { startTransition, useEffect, useLayoutEffect, useRef, useState } from "react";

// the server html of a section stays on screen as it is, and react takes it over later: when the section
// comes near the screen, or when the browser has a free moment, one section at a time. so the first load
// only wakes up what is at the top. after the first page is up, a section mounts at once (moving between pages)

let pageUp = false;
const waiting: (() => void)[] = [];
let busy = false;

function whenIdle(fn: () => void) {
  if ("requestIdleCallback" in window) window.requestIdleCallback(fn, { timeout: 2500 });
  else setTimeout(fn, 250);
}

function next() {
  if (busy) return;
  const go = waiting.shift();
  if (!go) return;
  busy = true;
  whenIdle(() => {
    busy = false;
    go();
    next();
  });
}

// where an element sits under the wrapper, as child positions, so the same spot can be found in the new html
function pathTo(root: Element, el: Element | null) {
  const path: number[] = [];
  for (let n = el; n && n !== root; n = n.parentElement) {
    if (!n.parentElement) return null;
    path.unshift([...n.parentElement.children].indexOf(n));
  }
  return path;
}

export default function HydrateLater({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(() => typeof window === "undefined" || pageUp);
  // a field focused before the section woke up gets its focus back afterwards
  const focusAt = useRef<number[] | null>(null);

  useLayoutEffect(() => {
    const path = focusAt.current;
    if (!on || !path || !ref.current) return;
    focusAt.current = null;
    let el: Element | undefined = ref.current;
    for (const i of path) el = el?.children[i];
    if (el instanceof HTMLElement) el.focus({ preventScroll: true });
  }, [on]);

  useEffect(() => {
    pageUp = true;
    if (on) return;
    // nothing from the server to keep (the content came in the browser): show it now
    if (!ref.current?.firstChild) {
      setOn(true);
      return;
    }
    let closed = false;
    let started = false;
    const go = () => {
      if (closed || started) return;
      started = true;
      // a transition, so the work is cut in small pieces and a tap is never kept waiting
      startTransition(() => setOn(true));
    };
    // focus inside wakes the section at once (the field gets its focus back), a tap starts it now
    const root = ref.current;
    const focused = () => {
      if (closed || !root) return;
      focusAt.current = pathTo(root, document.activeElement);
      setOn(true);
    };
    root?.addEventListener("focusin", focused);
    root?.addEventListener("pointerdown", go);
    // focused even before the page woke up (someone typing while it loaded)
    if (root?.contains(document.activeElement)) focused();
    const first = root?.firstElementChild;
    const near = first ? new IntersectionObserver((es) => es.some((e) => e.isIntersecting) && go(), { rootMargin: "600px 0px" }) : null;
    if (first) near?.observe(first);
    waiting.push(go);
    next();
    return () => {
      closed = true;
      near?.disconnect();
      root?.removeEventListener("focusin", focused);
      root?.removeEventListener("pointerdown", go);
    };
  }, [on]);

  if (on) {
    return (
      <div ref={ref} className="contents">
        {children}
      </div>
    );
  }
  // while waiting, react leaves the html the server sent inside this div alone
  return <div ref={ref} className="contents" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: "" }} />;
}
