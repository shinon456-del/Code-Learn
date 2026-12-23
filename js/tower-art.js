/* Animated pixel towers on the tower cards: 96 x 150 pixels, scaled up. */
(function () {
  const COLORS = { html: ["#f0643c", "#c63d1c", "#7e2410"], css: ["#5b93ff", "#2a62e8", "#173a96"], js: ["#ffe066", "#e8b90c", "#946f00"] };
  const STONE = ["#3d4266", "#565c85", "#737aa3", "#9299bd", "#b3b9d6"];
  const noise = (x, y) => Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;

  function draw(c, t) {
    const g = c.getContext("2d");
    const card = c.closest(".tower-card");
    const hot = !!card?.matches(":hover, :focus-visible");
    const [hi, mid, low] = COLORS[c.dataset.k];
    const p = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), w, h); };

    // Night sky, stars, moon, clouds and hills
    ["#0d1130", "#151b42", "#212a58", "#33417a", "#4d5c94"].forEach((col, i) => p(0, i * 30, 96, 30, col));
    for (let i = 0; i < 28; i++) if ((t + i * 7) % 23 > 3) p(noise(i, 1) * 96, noise(i, 2) * 80, 1, 1, "#e8edff");
    p(74, 10, 10, 14, "#f4efd2"); p(72, 12, 14, 10, "#f4efd2"); p(75, 14, 3, 3, "#d5cfae"); p(80, 19, 2, 2, "#d5cfae");
    [[0, 34, 0.25], [60, 62, 0.15]].forEach(([s, y, v]) => {
      const x = ((s + t * v) % 130) - 30;
      p(x + 6, y, 12, 3, "#46548c"); p(x, y + 3, 28, 4, "#3a477c");
    });
    for (let x = 0; x < 96; x += 2) {
      const h = Math.round(14 + Math.sin(x / 13) * 6 + Math.sin(x / 5) * 2);
      p(x, 140 - h, 2, h, "#1d3450");
    }

    // Stone shaft: rounded shading (lit from the right) and staggered bricks
    function wall(left, width, top, bottom) {
      for (let y = top; y < bottom; y++) {
        const row = Math.floor(y / 5);
        for (let x = left; x < left + width; x++) {
          const u = (x - left) / width;
          let s = u < 0.12 ? 0 : u < 0.3 ? 1 : u < 0.55 ? 2 : u < 0.86 ? 3 : 2;
          const brick = Math.floor((x + (row % 2) * 4) / 8);
          if (y % 5 === 0 || (x + (row % 2) * 4) % 8 === 0) s = Math.max(0, s - 1);
          else if (noise(brick, row) > 0.8) s = Math.min(4, s + 1);
          p(x, y, 1, 1, STONE[s]);
        }
      }
    }
    wall(27, 42, 58, 138);
    wall(22, 52, 134, 140);
    wall(21, 54, 50, 61); // overhanging top
    for (let x = 21; x < 72; x += 11) wall(x, 7, 44, 50);
    p(21, 60, 54, 2, STONE[0]);
    for (let x = 25; x < 72; x += 7) p(x, 62, 3, 3, STONE[1]);

    // Tiled cone roof
    for (let y = 16; y < 46; y++) {
      const half = Math.round((y - 15) * 0.78);
      for (let x = 48 - half; x < 48 + half; x++) {
        const u = (x - 48 + half) / (half * 2);
        const edge = y % 4 === 0 || (x + (Math.floor(y / 4) % 2) * 3) % 6 === 0;
        p(x, y, 1, 1, u < 0.3 || edge ? low : u < 0.65 ? mid : hi);
      }
    }
    p(24, 45, 48, 2, low);

    // Waving flag
    p(47, 2, 2, 15, "#8a6a52"); p(46, 1, 4, 2, "#ffd34d");
    for (let i = 0; i < 18; i++) {
      const wave = Math.round(Math.sin(t * (hot ? 1.1 : 0.5) - i * 0.6) * (i / 7));
      p(49 + i, 3 + wave, 1, 9 - Math.floor(i / 6), i % 6 < 3 ? mid : hi);
    }

    // One window lights for every 10 floors cleared (all glow while pointed at)
    const lit = Math.ceil(c.dataset.cl / 10);
    [[45, 116], [34, 101], [56, 89], [34, 77], [52, 68]].forEach(([x, y], i) => {
      const on = hot || i < lit;
      p(x - 1, y + 1, 8, 11, STONE[0]); p(x + 1, y - 1, 4, 3, STONE[0]);
      const glow = on ? (noise(i, Math.floor(t / 3)) > 0.3 ? "#ffd34d" : "#ffb52e") : "#141a38";
      p(x, y + 2, 6, 9, glow); p(x + 1, y, 4, 3, glow);
      p(x + 2, y, 2, 11, STONE[0]); p(x - 1, y + 12, 8, 2, STONE[4]);
    });

    // Door, steps and banner
    p(39, 124, 18, 16, STONE[0]); p(42, 121, 12, 4, STONE[0]);
    p(41, 125, 14, 15, hot ? "#ffd34d" : "#5a3a24"); p(43, 123, 10, 3, hot ? "#ffd34d" : "#5a3a24");
    if (!hot) { [44, 48, 52].forEach((x) => p(x, 124, 1, 16, "#3b2416")); p(51, 133, 2, 2, "#ffd34d"); }
    p(37, 140, 22, 2, STONE[3]); p(34, 142, 28, 2, STONE[2]);

    // Ivy
    for (let i = 0; i < 70; i++) {
      const y = 92 + noise(i, 5) * 46;
      p(27 + noise(i, 6) * (y - 90) * 0.22, y, 2, 2, i % 3 ? "#2f7a4a" : "#4ea862");
    }

    // Torches with flickering flames and rising sparks
    [30, 64].forEach((x, i) => {
      const f = Math.floor(noise(t, i) * 4);
      g.globalAlpha = 0.18; p(x - 6, 115, 14, 16, "#ffb02e"); g.globalAlpha = 1;
      p(x, 126, 2, 7, "#6b4a32"); p(x - 1, 126, 4, 2, "#2a2033");
      p(x - 1, 121 - f, 4, 5 + f, "#ff7a1a"); p(x, 122 - f, 2, 3 + f, "#ffd34d");
      const s = (t + i * 9) % 14;
      p(x + Math.sin(s) * 2, 118 - s, 1, 1, "#ffb02e");
    });

    // Ground and grass
    p(0, 144, 96, 6, "#2b2438"); p(0, 140, 27, 4, "#2f6b4d"); p(69, 140, 27, 4, "#2f6b4d"); p(27, 142, 7, 2, "#2f6b4d"); p(62, 142, 7, 2, "#2f6b4d");
    for (let x = 2; x < 96; x += 5) if (x < 30 || x > 64) p(x + (Math.floor(t / 6 + x) % 2), 137, 1, 3, "#58a46a");

    // Birds circling
    for (let i = 0; i < 3; i++) {
      const x = ((t * (0.7 + i * 0.2) + i * 45) % 120) - 10, y = 24 + i * 13 + Math.sin(t / 8 + i) * 4;
      const up = Math.floor(t / 3 + i) % 2 ? -1 : 1;
      p(x, y, 2, 1, "#05071a"); p(x - 2, y + up, 2, 1, "#05071a"); p(x + 2, y + up, 2, 1, "#05071a");
    }
  }

  window.drawTower = draw;
  let tick = 0;
  const still = () => document.documentElement.dataset.motion === "off" || matchMedia("(prefers-reduced-motion: reduce)").matches;
  setInterval(() => {
    if (document.hidden) return;
    const moving = !still();
    if (moving) tick++;
    document.querySelectorAll("canvas.keep").forEach((c) => c.offsetParent && draw(c, moving ? tick : 8));
  }, 90);
})();
