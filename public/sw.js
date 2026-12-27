// Lets CYBREZ be installed, open faster, and show a friendly offline page.
//
// Only the app's own files are kept on the phone. Answers from the API
// (messages, bookings, files) are never stored here, so nothing private stays
// behind after someone logs out.
const CACHE = "cybrez-shell-v1";
const OFFLINE = "/offline.html";
const ALWAYS = [OFFLINE, "/icons/icon-192.png", "/favicon.svg"];
const MAX_FILES = 60;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(ALWAYS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            .filter((name) => name.startsWith("cybrez-") && name !== CACHE)
            .map((name) => caches.delete(name)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

/** Forget files from older versions of the app, oldest first. */
async function trim(cache) {
  const assets = (await cache.keys()).filter((request) =>
    new URL(request.url).pathname.startsWith("/assets/"),
  );
  await Promise.all(
    assets
      .slice(0, Math.max(0, assets.length - MAX_FILES))
      .map((request) => cache.delete(request)),
  );
}

async function fromCacheFirst(event) {
  const cache = await caches.open(CACHE);
  const saved = await cache.match(event.request);
  if (saved) return saved;
  const response = await fetch(event.request);
  const type = response.headers.get("content-type") ?? "";
  // Some hosts answer a missing file with the home page. Do not keep that.
  if (response.ok && !type.includes("text/html")) {
    const copy = response.clone();
    event.waitUntil(cache.put(event.request, copy).then(() => trim(cache)));
  }
  return response;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;

  if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(() => caches.match(OFFLINE)));
  } else if (
    // These names change whenever the file changes, so a saved copy is safe.
    url.pathname.startsWith("/assets/")
  ) {
    event.respondWith(fromCacheFirst(event));
  } else if (ALWAYS.includes(url.pathname)) {
    event.respondWith(fetch(request).catch(() => caches.match(request)));
  }
});
