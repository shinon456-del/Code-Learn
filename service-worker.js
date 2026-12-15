const CACHE = "codelearn-v57";
const CORE = [
  "./",
  "index.html",
  "pretest.html",
  "lessons.html",
  "lab.html",
  "assessment.html",
  "css/style.css",
  "css/fx.css",
  "css/learner-tools.css",
  "css/quest.css",
  "js/fx.js",
  "js/sync.js",
  "assets/wizard-single.png",
  "js/episode.js",
  "css/pixel.css",
  "assets/bg/site-day.svg",
  "assets/bg/site-night.svg",
  "assets/logo.svg",
  "favicon.ico",
  "assets/icon-192.png",
  "assets/emo/bang.svg",
  "assets/emo/bulb.svg",
  "assets/emo/check.svg",
  "assets/emo/star.svg",
  "js/parts.js",
  "js/script.js",
  "js/towers.js",
  "js/hints.js",
  "js/quest.js",
  "js/learner-tools.js",
  "assets/bg/html-0.webp",
  "assets/bg/html-1.webp",
  "assets/bg/html-2.webp",
  "assets/bg/css-0.webp",
  "assets/bg/css-1.webp",
  "assets/bg/css-2.webp",
  "assets/bg/js-0.webp",
  "assets/bg/js-1.webp",
  "assets/bg/js-2.webp",
  "assets/sprites/imp.png",
  "assets/sprites/sb.png",
  "assets/sprites/arrow.png",
  "assets/fx/fireball-flight.png",
  "assets/fx/fireball-impact.png",
  "assets/fx/ice-shard-flight.png",
  "assets/fx/ice-shard-impact.png",
  "assets/fx/lightning-bolt-flight.png",
  "assets/fx/lightning-bolt-impact.png",
  "assets/fx/arcane-bolt-flight.png",
  "assets/fx/arcane-bolt-impact.png",
  "assets/fx/holy-lance-flight.png",
  "assets/fx/holy-lance-impact.png",
  "assets/fx/water-bolt-flight.png",
  "assets/fx/water-bolt-impact.png",
  "assets/sprites/di.png",
  "assets/sprites/da.png",
  "assets/sprites/dh.png",
  "assets/sprites/dd.png",
  "assets/sprites/bi.png",
  "assets/sprites/ba.png",
  "assets/sprites/bh.png",
  "assets/sprites/bd.png",
  "assets/sprites/oa.png",
  "assets/sprites/od.png",
  "assets/sprites/oh.png",
  "assets/sprites/oi.png",
  "assets/sprites/sa.png",
  "assets/sprites/sd.png",
  "assets/sprites/sh.png",
  "assets/sprites/si.png",
  "assets/sprites/sw.png",
  "assets/sprites/wh.png",
];

const NEWMON = "slimeg goblin ghostp evileye knight maw darkarm dragon nightborne bringer frost cthulhu demonslime wizard m001 m002 m003 m004 m005 m006 m007 m008 m009 m010 m011 m012 m013 m014 m015 m016 m017 m018 m019 m020 m021 m022 m023 m024 m025 m026 m027 m028 m029 m030 m031".split(" ").map((id) => "assets/mon/" + id + ".png");

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) =>
        cache.addAll(CORE).then(() => Promise.all(NEWMON.map((u) => cache.add(u).catch(() => {})))),
      )
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || request.method !== "GET") return;

  event.respondWith(
    (async () => {
      try {
        const cached = await caches.match(request);
        if (cached) return cached;
        const response = await fetch(request);
        if (response.ok) {
          const cache = await caches.open(CACHE);
          cache.put(request, response.clone()).catch(() => {});
        }
        return response;
      } catch (error) {
        // Only navigation requests should fall back to the home page. Returning
        // HTML for a missing script, stylesheet, or image causes misleading errors.
        if (request.mode === "navigate") {
          return (
            (await caches.match("index.html")) ||
            new Response("Offline", { status: 503, statusText: "Offline" })
          );
        }
        return new Response("", { status: 503, statusText: "Offline" });
      }
    })(),
  );
});
