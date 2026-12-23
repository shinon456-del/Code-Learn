/* Opening story: four short scenes, English with Bisaya subtitles. Shown once, replayable. */
window.playStory = function (heroHTML) {
  const SCENES = [
    ["Three towers once held all the knowledge of the Web.", "Tulo ka tore ang kanhi nagtipig sa tanang kahibalo sa Web."],
    ["Then the bug monsters took over, floor by floor.", "Unya giilog kini sa mga bug monster, andana por andana."],
    ["Only someone who can write code can drive them out.", "Ang makasulat lang og code ang makapalayas kanila."],
    ["Your climb begins, young coder.", "Magsugod na ang imong pagsaka, batan-ong coder."],
  ];
  const d = document.createElement("dialog");
  d.className = "story";
  d.setAttribute("aria-label", "Opening story");
  d.innerHTML = `<div class="story__stage"><canvas width="300" height="150" aria-hidden="true"></canvas><div class="story__hero">${heroHTML}</div></div>
    <div aria-live="polite"><p class="story__en"></p><p class="story__bis" lang="ceb"></p></div>
    <p><button type="button" class="btn btn--primary" data-next>Next</button> <button type="button" class="btn" data-skip>Skip</button></p>`;
  document.body.append(d);
  const g = d.querySelector("canvas").getContext("2d");
  g.imageSmoothingEnabled = false;
  const towers = ["html", "css", "js"].map((k) => {
    const c = document.createElement("canvas");
    c.width = 96; c.height = 150; c.dataset.k = k;
    return c;
  });
  const still = document.documentElement.dataset.motion === "off" || matchMedia("(prefers-reduced-motion: reduce)").matches;
  let scene = 0, t = 0, since = 0;

  function monster(x, y, color) {
    const p = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x) + a, Math.round(y) + b, w, h); };
    p(2, 0, 2, 3, color); p(10, 0, 2, 3, color); p(2, 3, 10, 2, color); p(0, 5, 14, 7, color);
    p(3, 6, 3, 3, "#fff"); p(8, 6, 3, 3, "#fff"); p(4, 7, 2, 2, "#c00"); p(8, 7, 2, 2, "#c00");
    p(1, 12, 3, 2, color); p(10, 12, 3, 2, color);
  }

  function frame() {
    towers.forEach((c, i) => {
      c.dataset.cl = scene === 0 ? 50 : 0;
      drawTower(c, still ? 8 : t);
      g.drawImage(c, i * 102, 0);
    });
    g.fillStyle = "#0d1130";
    g.fillRect(96, 0, 6, 150);
    g.fillRect(198, 0, 6, 150);
    if (scene === 1 || scene === 2) {
      if (scene === 1) { g.fillStyle = "rgba(90,0,60,.3)"; g.fillRect(0, 0, 300, 150); }
      for (let i = 0; i < 9; i++) {
        const climb = scene === 1 && !still ? Math.min(since, 60) : 60;
        monster((i % 3) * 102 + 30 + (i % 2) * 22, 130 - climb * (0.5 + Math.floor(i / 3) * 0.5) + Math.sin(t / 3 + i), ["#8b3fd1", "#3fae5a", "#d1483f"][i % 3]);
      }
    }
    if (scene === 3) {
      // The first door opens.
      const open = still ? 16 : Math.min(16, since / 2);
      g.fillStyle = "#ffd34d";
      g.fillRect(48 - open / 2, 124, open, 16);
    }
  }

  /* Each scene has its own sound: [pitch, seconds, wave, delay in ms]. */
  const SOUNDS = [
    [[523, 0.3, "triangle", 0], [659, 0.3, "triangle", 180], [784, 0.5, "triangle", 360]],
    [[110, 0.3, "sawtooth", 0], [92, 0.3, "sawtooth", 250], [73, 0.6, "sawtooth", 500]],
    [0, 350, 700, 1050, 1400, 1750].map((ms) => [150, 0.05, "square", ms]),
    [[196, 0.25, "square", 0], [392, 0.15, "square", 300], [523, 0.15, "square", 450], [784, 0.45, "square", 600]],
  ];
  let timers = [];
  function sounds() {
    timers.forEach(clearTimeout);
    // Before the first tap the browser would hold these back and play them late.
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
    timers = SOUNDS[scene].map(([hz, s, wave, ms]) => setTimeout(() => window.SFX?.(hz, s, wave), ms));
  }

  function show() {
    sounds();
    since = 0;
    d.querySelector(".story__en").textContent = SCENES[scene][0];
    d.querySelector(".story__bis").textContent = SCENES[scene][1];
    d.querySelector("[data-next]").textContent = scene === 3 ? "Start climbing" : "Next";
    d.querySelector(".story__hero").dataset.scene = scene;
  }

  const timer = setInterval(() => {
    if (!still) {
      t++;
      if (++since > 70 && scene < 3) { scene++; show(); }
    }
    frame();
  }, 90);
  d.addEventListener("click", (e) => {
    if (e.target.closest("[data-skip]") || (e.target.closest("[data-next]") && scene === 3)) d.close();
    else if (e.target.closest("[data-next]")) { scene++; show(); frame(); }
  });
  d.addEventListener("close", () => { clearInterval(timer); timers.forEach(clearTimeout); d.remove(); });
  show();
  frame();
  d.showModal();
  try { localStorage.setItem("codelearn-story", "seen"); } catch (e) {}
};
