/* Offline support.
   Pages, styles and scripts: network first, so a new deploy shows up on the next load; the saved copy is used
   when offline or when the network is very slow. Pictures, fonts and sounds: saved copy first. */
const CACHE = "codelearn-v81";

self.window = self; // the data file below assigns to window
importScripts("js/data/monsters.js");

const CODE = [
  "./", "index.html", "pretest.html", "lessons.html", "lab.html", "assessment.html", "teacher.html", "certificate.html", "js/certificate.js", "practice.html", "js/practice.js", "js/lang.js", "js/tower-art.js", "js/story.js",
  "css/site.css", "css/quest.css",
  "js/core.js", "js/layout.js", "js/editor.js", "js/home.js", "js/tests.js", "js/lessons.js", "js/episode.js", "js/episode-fx.js",
  "js/teacher.js", "js/quest.js", "js/quest-stage.js", "js/quest-audio.js",
  "js/data/parts.js", "js/data/tests.js", "js/data/towers.js", "js/data/hints.js", "js/data/monsters.js",
  "assets/logo.svg", "assets/icon-192.png",
  "assets/fonts/jersey-15-latin-400-normal.woff2",
  "assets/fonts/atkinson-hyperlegible-latin-400-normal.woff2", "assets/fonts/atkinson-hyperlegible-latin-700-normal.woff2",
  "assets/fonts/atkinson-hyperlegible-latin-400-italic.woff2",
];

/* Game and lesson art. Saved in the background; one missing file does not stop the rest. */
const ART = [
  "assets/bg/site-day.svg", "assets/bg/site-night.svg", "assets/bg/clouds-day.svg", "assets/bg/clouds-night.svg", "assets/bg/sun.svg", "assets/bg/moon.svg", "assets/wizard-single.png",
  ...["html", "css", "js"].flatMap((tower) => [0, 1, 2].map((zone) => `assets/bg/${tower}-${zone}.webp`)),
  ...["imp", "wh"].map((n) => `assets/sprites/${n}.png`),
  ...["knight", "archer", "wizard", "arrow"].map((n) => `assets/heroes/${n}.png`),
  ...["fireball", "ice-shard", "lightning-bolt", "arcane-bolt", "holy-lance", "water-bolt"].flatMap((n) => [`assets/fx/${n}-flight.png`, `assets/fx/${n}-impact.png`]),
  ...["star", "bulb", "check", "bang"].map((n) => `assets/emo/${n}.svg`),
  /* The wizard's narration: 15 lessons, 10 lines each. */
  ...Array.from({ length: 150 }, (_, i) => `assets/audio/lesson${String(Math.floor(i / 10) + 1).padStart(2, "0")}-line${String((i % 10) + 1).padStart(2, "0")}.mp3`),
  ...Object.keys(self.MONSTERS).map((id) => `assets/mon/${id}.png`),
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then(async (cache) => {
      await cache.addAll(CODE);
      await Promise.allSettled(ART.map((url) => cache.add(url)));
      await self.skipWaiting();
    })
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || !request.url.startsWith(self.location.origin)) return;
  const isCode = request.mode === "navigate" || /\.(html|css|js)(\?|$)/.test(request.url);
  event.respondWith(isCode ? networkFirst(event) : cacheFirst(request));
});

async function fetchAndSave(cache, request) {
  const response = await fetch(request);
  if (response.status === 200) await cache.put(request, response.clone());
  return response;
}

async function networkFirst(event) {
  const cache = await caches.open(CACHE);
  const saved = await cache.match(event.request, { ignoreSearch: true });
  const fresh = fetchAndSave(cache, event.request);
  event.waitUntil(fresh.catch(() => {})); // let a slow download still update the cache
  if (!saved) return fresh;
  const tooSlow = new Promise((resolve) => setTimeout(() => resolve(saved), 3000));
  return Promise.race([fresh.catch(() => saved), tooSlow]);
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE);
  return (await cache.match(request)) || fetchAndSave(cache, request);
}
