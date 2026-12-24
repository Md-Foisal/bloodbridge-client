// BloodBridge service worker: the app shell and static files from the cache, public pages from the
// network with the last copy kept for when the phone is offline. private pages and the api are never stored
const VERSION = "v1";
const STATIC = `bb-static-${VERSION}`;
const PAGES = `bb-pages-${VERSION}`;
const OFFLINE = "/offline";
const LAST = "/__last-page";

const PRIVATE = [/^\/dashboard/, /^\/funding/, /^\/complete-profile/, /^\/login/, /^\/register/, /^\/donation-requests\/[^/]+/, /^\/api\//];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(STATIC).then((c) => c.addAll([OFFLINE, "/icons/icon-192.png"])).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("bb-") && k !== STATIC && k !== PAGES).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// logging out empties the stored pages, they may show the last person's menu
self.addEventListener("message", (event) => {
  if (event.data === "clear-pages") event.waitUntil(caches.delete(PAGES));
});

async function fromCacheFirst(request) {
  const hit = await caches.match(request);
  if (hit) return hit;
  const res = await fetch(request);
  if (res.ok) (await caches.open(STATIC)).put(request, res.clone());
  return res;
}

async function page(request, url) {
  try {
    const res = await fetch(request);
    if (res.ok && !res.redirected && res.type === "basic") {
      const c = await caches.open(PAGES);
      c.put(url.pathname + url.search, res.clone());
      c.put(LAST, new Response(url.pathname + url.search));
    }
    return res;
  } catch {
    return (await caches.match(url.pathname + url.search, { cacheName: PAGES })) || (await caches.match(OFFLINE)) || Response.error();
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/")) {
    event.respondWith(fromCacheFirst(request));
    return;
  }
  if (request.mode === "navigate") {
    if (PRIVATE.some((r) => r.test(url.pathname))) {
      event.respondWith(fetch(request).catch(async () => (await caches.match(OFFLINE)) || Response.error()));
      return;
    }
    event.respondWith(page(request, url));
  }
});
