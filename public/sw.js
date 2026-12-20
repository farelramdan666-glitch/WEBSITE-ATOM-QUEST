const CACHE = "atom-quest-v2-25";
const PRECACHE = ["/manifest.webmanifest", "/icons/icon-192.png", "/icons/icon-512.png", "/aset-asli/atom.png", "/aset-asli/bg-lab.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (e) => {
  if (e.data && e.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  // Jangan pernah cache /sw.js, stream audio MP3, atau HTTP Range request
  if (url.pathname === "/sw.js" || e.request.headers.has("range") || url.pathname.startsWith("/audio/")) return;

  const isHtml =
    e.request.mode === "navigate" ||
    url.pathname === "/" ||
    url.pathname === "/index.html" ||
    (e.request.headers.get("accept") || "").includes("text/html");

  const isCodeBundle = /\.(?:js|mjs|css)$/i.test(url.pathname) || url.pathname === "/manifest.webmanifest";

  // Network-first + bypass HTTP cache untuk HTML & bundle kode agar deploy baru tidak pernah tertahan cache lama
  if (isHtml || isCodeBundle) {
    e.respondWith(
      fetch(e.request, { cache: "no-cache" })
        .then((res) => {
          if (res.ok && res.status === 200) {
            const cp = res.clone();
            caches.open(CACHE).then((c) => c.put(e.request, cp));
          }
          return res;
        })
        .catch(() =>
          caches
            .match(e.request)
            .then((hit) => hit || (isHtml ? caches.match("/index.html") : null))
            .then((r) => r || Response.error())
        )
    );
    return;
  }

  // Cache-first untuk aset statis (gambar, ikon, font)
  e.respondWith(
    caches.match(e.request).then(
      (hit) =>
        hit ||
        fetch(e.request).then((res) => {
          if (res.ok && res.status === 200) {
            const cp = res.clone();
            caches.open(CACHE).then((c) => c.put(e.request, cp));
          }
          return res;
        })
    )
  );
});
