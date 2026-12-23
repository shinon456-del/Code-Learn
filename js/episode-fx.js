/* Magic for the animated lesson, drawn in code on a canvas over the stage.
   CL.episodeFx(canvas, hero, isPaused) returns { scene(name, track, step), talk(on), stop() }. */
(() => {
  "use strict";
  const COLORS = { HTML: "#ff9a4d", CSS: "#5cc8ff", JavaScript: "#ffe14d", Final: "#c89bff" };
  const RUNES = {
    HTML: ["<h1>", "<p>", "</>", "<a>", "<div>"],
    CSS: ["{ }", "color", ":", ";", "#id"],
    JavaScript: ["( )", "=>", "if", "let", "==="],
    Final: ["<>", "{ }", "( )", "</>", ";"],
  };

  CL.episodeFx = (canvas, hero, isPaused) => {
    const g = canvas.getContext("2d");
    let name = "greet";
    let track = "HTML";
    let step = 0;
    let talking = false;
    let time = 0;
    let since = 0; // seconds since the scene began
    let last = 0;
    let frame = 0;
    let sparks = [];

    const spark = (x, y, vx, vy, color, life = 1) => sparks.push({ x, y, vx, vy, color, life });
    const square = (x, y, s, color) => {
      g.fillStyle = color;
      g.fillRect(Math.round(x), Math.round(y), s, s);
    };
    const rune = (text, x, y, size, color, alpha = 1) => {
      g.globalAlpha = alpha;
      g.font = `700 ${size}px monospace`;
      g.textAlign = "center";
      g.lineWidth = 4;
      g.strokeStyle = "#1b2142";
      g.strokeText(text, x, y);
      g.fillStyle = color;
      g.fillText(text, x, y);
      g.globalAlpha = 1;
    };

    function draw(dt) {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== w || canvas.height !== h) Object.assign(canvas, { width: w, height: h });
      g.clearRect(0, 0, w, h);
      const c = canvas.getBoundingClientRect();
      const b = hero.getBoundingClientRect();
      const feet = { x: b.left - c.left + b.width / 2, y: b.bottom - c.top - 6 };
      const staff = { x: b.left - c.left + b.width * 0.82, y: b.top - c.top + b.height * 0.22 };
      const color = name === "watch" ? "#ff5a5a" : COLORS[track] || COLORS.Final;
      const runes = RUNES[track] || RUNES.Final;

      /* Spell circle under the wizard, for the greeting and while casting */
      if (name === "greet" || name === "cast" || name === "watch") {
        const grow = Math.min(1, since * 2);
        for (let i = 0; i < 28; i++) {
          const a = (i / 28) * Math.PI * 2 + time;
          square(feet.x + Math.cos(a) * b.width * 0.6 * grow, feet.y + Math.sin(a) * 10 * grow, 4, color);
        }
      }
      /* Glow at the staff, stronger while he speaks */
      const pulse = talking ? 1 + Math.sin(time * 12) * 0.35 : 0.7;
      const glow = g.createRadialGradient(staff.x, staff.y, 0, staff.x, staff.y, 22 * pulse);
      glow.addColorStop(0, color);
      glow.addColorStop(1, "transparent");
      g.fillStyle = glow;
      g.fillRect(staff.x - 40, staff.y - 40, 80, 80);
      if (Math.random() < (talking ? 0.35 : 0.08)) spark(staff.x, staff.y, (Math.random() - 0.5) * 40, -20 - Math.random() * 30, color);

      if (name === "idea" || name === "remember") {
        runes.forEach((text, i) => {
          const a = time * 0.7 + (i / runes.length) * Math.PI * 2;
          rune(name === "remember" ? "★" : text, w * 0.64 + Math.cos(a) * w * 0.26, h * 0.76 + Math.sin(a) * h * 0.13, 17, color);
        });
      }
      if (name === "step" || name === "cast") rune(`Step ${step}`, w * 0.62, h * 0.82, Math.round(18 + Math.max(0, 0.3 - since) * 60), color);
      if (name === "cast") {
        /* Runes stream from the staff down toward the code */
        for (let i = 0; i < 6; i++) {
          const t = (time * 0.8 + i / 6) % 1;
          rune(runes[i % runes.length], staff.x + (w * 0.3 - staff.x) * t, staff.y + (h + 10 - staff.y) * t * t, 15, color, 1 - t * 0.5);
        }
      }
      if (name === "watch") rune("!", w * 0.66, h * 0.82 + Math.sin(time * 8) * 4, 38, color);
      if (name === "turn" && since < 4 && Math.random() < 0.07) {
        const x = w * (0.25 + Math.random() * 0.65);
        const y = h * (0.5 + Math.random() * 0.35);
        const tint = Object.values(COLORS)[Math.floor(Math.random() * 4)];
        for (let i = 0; i < 24; i++) spark(x, y, Math.cos(i / 3.8) * 70, Math.sin(i / 3.8) * 70, tint);
      }

      sparks = sparks.filter((p) => (p.life -= dt) > 0);
      sparks.forEach((p) => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        square(p.x, p.y, p.life > 0.5 ? 4 : 3, p.color);
      });
    }

    function loop(now) {
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      if (!isPaused()) {
        time += dt;
        since += dt;
        draw(dt);
      }
      frame = requestAnimationFrame(loop);
    }

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      sparks = [];
      g.clearRect(0, 0, canvas.width, canvas.height);
    };

    return {
      scene(next, lang, k = 0) {
        name = next;
        track = lang;
        step = k;
        since = 0;
        if (!frame && !CL.reduced()) frame = requestAnimationFrame(loop);
      },
      talk: (on) => (talking = on),
      stop,
    };
  };
})();
