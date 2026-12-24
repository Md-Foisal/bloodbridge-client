/* eslint-disable @next/next/no-html-link-for-pages -- the offline page may have no app scripts, so plain links are the point */
import type { Metadata } from "next";
import { LogoMark } from "@/components/layout/logo";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Offline", robots: { index: false } };

// the page's own scripts may not be stored yet when the phone is offline, so the "last page" link
// is filled in by this small inline script, from what the service worker kept
const LAST = `(function(){try{caches.match("/__last-page").then(function(r){return r&&r.text()}).then(function(p){if(!p||p.charAt(0)!=="/"||p==="/offline")return;var a=document.getElementById("last-page");a.href=p;a.hidden=false})}catch(e){}})()`;

// what the app shows when the phone has no connection and the page was never opened before
export default function OfflinePage() {
  return (
    <main className="wrap flex min-h-svh max-w-xl flex-col items-center justify-center gap-5 py-16 text-center">
      <LogoMark className="size-10" />
      <h1 className="heading-section">You&apos;re offline</h1>
      <p className="max-w-md text-lg leading-relaxed text-muted-foreground">
        This page needs a connection. Pages you opened before still work, and everything is back as soon as you are online.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <a
          id="last-page"
          hidden
          href="/"
          className={cn(buttonVariants({ size: "lg" }))}
        >
          Open the last page you viewed
        </a>
        <a href="/" className={cn(buttonVariants({ size: "lg", variant: "outline" }))}>
          Go to the home page
        </a>
      </div>
      <script dangerouslySetInnerHTML={{ __html: LAST }} />
    </main>
  );
}
