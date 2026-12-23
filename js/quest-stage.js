/* Code Quest stage: the pixel-art hero and monster, the painted backgrounds and the battle effects.
   Game rules are in quest.js; this file only draws. Monster data is in data/monsters.js. */
(() => {
  "use strict";
  const MONSTERS = window.MONSTERS;
  const FLYERS = new Set(window.MONSTER_FLYERS);
  const MONSTER_ANIM = { idle: "i", atk: "a", hurt: "h", death: "d", walk: "w" };

  /* Hero sprite sheets in assets/heroes: one row per animation, [row, number of frames].
     frame  size of one frame     box  where the hero stands inside a frame
     zoom   screen pixels per art pixel, close to the monsters' so both look equally detailed */
  const HERO_ART = {
    sword: { sheet: "knight", frame: [180, 180], box: [73, 63, 47, 51], zoom: 2.7,
      idle: [0, 11], walk: [1, 8], atk: [[4, 7], [5, 7]], hurt: [6, 4], death: [7, 11] },
    bow: { sheet: "archer", frame: [100, 100], box: [35, 31, 32, 36], zoom: 3.3,
      idle: [0, 10], walk: [1, 8], atk: [[4, 6]], hurt: [5, 3], death: [6, 10] },
    magic: { sheet: "wizard", frame: [231, 190], box: [82, 55, 57, 86], zoom: 1.9,
      idle: [0, 6], walk: [1, 8], atk: [[3, 8]], hurt: [6, 4], death: [7, 7] },
  };
  /* Seconds per frame. */
  const HERO_PACE = { idle: 0.11, walk: 0.07, atk: 0.04, hurt: 0.08, death: 0.09 };

  const HEROES = {
    sword: { name: "Swordsman", about: "Charges in with a blade.", lines: ["My blade never misses!", "Clean cut. Clean code!", "Next floor, here I come!"] },
    bow: { name: "Archer", about: "Shoots arrows from afar.", lines: ["Bullseye!", "Right on target, like your code!", "One arrow was enough."] },
    magic: { name: "Mage", about: "Casts a random spell each time.", lines: ["Magic and logic win again!", "That spell compiled perfectly!", "Knowledge is my mana."] },
  };

  /* Spell sheets in assets/fx: flight and impact, each [frame width, frame height, frames] */
  const SPELLS = {
    fireball: [[72, 32, 6], [64, 56, 13]],
    "ice-shard": [[68, 32, 6], [70, 66, 14]],
    "lightning-bolt": [[72, 32, 10], [64, 64, 12]],
    "arcane-bolt": [[68, 32, 8], [66, 64, 15]],
    "holy-lance": [[72, 28, 8], [72, 72, 17]],
    "water-bolt": [[56, 28, 6], [72, 52, 18]],
  };

  /* Long-range monsters stay where they are and cast. [spell, how it arrives]:
     "bolt" flies across the arena, "strike" erupts right on the hero. Monsters not listed run in and hit. */
  const CASTERS = {
    m001: ["arcane-bolt"], m003: ["water-bolt"], m005: ["lightning-bolt", "strike"], m006: ["ice-shard"],
    m007: ["arcane-bolt"], m009: ["water-bolt"], m010: ["arcane-bolt"], m012: ["holy-lance", "strike"],
    m013: ["arcane-bolt"], m014: ["fireball"], m015: ["ice-shard"], m016: ["water-bolt"],
    m017: ["fireball"], m018: ["arcane-bolt"], m021: ["holy-lance", "strike"], m022: ["ice-shard"],
    m024: ["arcane-bolt"], m025: ["fireball", "strike"], m027: ["holy-lance"], m028: ["ice-shard"],
    m029: ["fireball"], m030: ["holy-lance", "strike"], m031: ["water-bolt", "strike"],
    dragon: ["fireball"], wizard: ["fireball"], cthulhu: ["arcane-bolt"],
  };

  /* The attack effects already drawn in each caster's sheet: [how it moves, left, top, right, bottom (px inside a frame), first frame, last frame]. */
  const OWN_FX = {"m003": ["fly", 80, 21, 157, 60, 4, 8], "m005": ["ground", 111, 2, 170, 137, 5, 7], "m006": ["fly", 57, 29, 142, 98, 4, 9], "m007": ["beam", 84, 46, 164, 100, 4, 9], "m010": ["beam", 82, 21, 145, 68, 4, 8], "m012": ["ground", 96, 2, 147, 73, 3, 8], "m013": ["beam", 88, 59, 165, 95, 4, 6], "m014": ["fly", 78, 2, 172, 71, 4, 8], "m015": ["fly", 85, 29, 175, 75, 4, 7], "m016": ["fly", 85, 2, 178, 79, 4, 9], "m017": ["beam", 75, 22, 160, 61, 4, 7], "m018": ["fly", 94, 21, 165, 73, 4, 8], "m021": ["ground", 73, 24, 142, 68, 4, 8], "m024": ["fly", 71, 18, 151, 52, 4, 8], "m025": ["ground", 100, 76, 159, 127, 4, 8], "m027": ["fly", 81, 2, 176, 65, 4, 9], "m028": ["fly", 74, 2, 180, 140, 7, 8], "m029": ["fly", 47, 2, 153, 94, 4, 7], "m030": ["ground", 108, 2, 166, 138, 4, 7], "m031": ["ground", 87, 52, 166, 71, 4, 7], "wizard": ["beam", 47, 24, 97, 67, 0, 7], "cthulhu": ["beam", 74, 11, 136, 60, 0, 5]};

  /* How far down each painted background the arena window sits (%). Keys are tower-zone. */
  const BACKDROP_Y = { "html-0": 84, "html-1": 97, "html-2": 82, "css-0": 97, "css-1": 89, "css-2": 100, "js-0": 97, "js-1": 82, "js-2": 100 };

  /* One animated sprite: a fixed window onto a sprite sheet whose frames run left to right. */
  const actor = ({ width, height, flip, filter, frameW, frameH, sheet, rowY, transform, frames, seconds, once }) =>
    `<div class="actor${flip ? " actor--flipped" : ""}" style="width:${width}px;height:${height}px;${filter ? "filter:" + filter : ""}">` +
    `<div class="actor__sheet" style="width:${frameW}px;height:${frameH}px;background-image:url(${sheet});transform:${transform};--w:${(frames - 1) * frameW}px;--y:${rowY}px;` +
    `animation:sheet-run ${seconds.toFixed(2)}s steps(${frames},jump-none) ${once ? "1 forwards" : "infinite"}"></div></div>`;

  let swing = 0; // alternates the swordsman's two cuts

  /* `ms` stretches an attack so the arrow or spell leaves on the right frame. */
  function heroHTML(id, state, size, flip, ms) {
    const art = HERO_ART[id];
    const name = art[state] ? state : "idle";
    const [row, frames] = name === "atk" ? art.atk[swing++ % art.atk.length] : art[name];
    const [frameW, frameH] = art.frame;
    const [x, y, w, h] = art.box;
    const scale = art.zoom * size;
    return actor({
      width: w * scale, height: h * scale, flip, frameW, frameH,
      sheet: `assets/heroes/${art.sheet}.png`, rowY: -row * frameH, transform: `scale(${scale}) translate(${-x}px,${-y}px)`,
      frames, seconds: name === "atk" && ms ? ms / 1000 : frames * HERO_PACE[name], once: name !== "idle" && name !== "walk",
    });
  }

  function restartClass(el, name) {
    el.classList.remove(name);
    void el.offsetWidth; // forces the CSS animation to start again
    el.classList.add(name);
  }

  ["imp", "wh"].forEach((name) => (new Image().src = `assets/sprites/${name}.png`));
  ["knight", "archer", "wizard", "arrow"].forEach((name) => (new Image().src = `assets/heroes/${name}.png`));

  CL.createStage = ({ sound }) => {
    const $ = (id) => document.getElementById(id);
    const room = $("arena");
    const heroBox = $("heroSprite");
    const foeBox = $("monsterSprite");
    let weapon = "sword";
    let heroState = "idle";
    let foe = { key: "slimeg", height: 90, boss: false, glow: 0, state: "idle", running: false, reversed: false };
    let lastSpell = "";
    let backdrop = "";
    let tauntTimer;
    let speechTimer;

    /* Sprites grow with the arena, between 1x and 1.7x. */
    const arenaScale = () => Math.min(1.7, Math.max(1, room.clientHeight / 270));

    function setHero(state, ms, flip) {
      heroState = state;
      heroBox.innerHTML = heroHTML(weapon, state, arenaScale(), flip, ms);
      if (ms) setTimeout(() => heroState === state && setHero("idle"), ms);
    }

    function setFoe(state, ms) {
      foe.state = state;
      foeBox.parentNode.classList.toggle("is-lunging", state === "atk" && !foe.running);
      const m = MONSTERS[foe.key];
      const wanted = MONSTER_ANIM[state] || "i";
      const anim = m.n[wanted] ? wanted : "i";
      const frames = m.n[anim];
      const once = anim !== "i" && anim !== "w";
      const zoom = Math.min(foe.height / m.ih, (m.cap * arenaScale()) / m.iw);
      foeBox.innerHTML = actor({
        width: m.iw * zoom, height: m.ih * zoom,
        flip: Boolean(m.fl) !== foe.reversed,
        filter: foe.boss ? `drop-shadow(0 0 10px hsl(${(foe.glow * 47) % 360} 90% 55%))` : "",
        frameW: m.w, frameH: m.h, sheet: `assets/mon/${foe.key}.png`, rowY: -m.r[anim] * m.h,
        transform: `scale(${zoom}) translate(${-m.x}px,${-m.y}px)`,
        frames, seconds: frames * (anim === "w" ? 0.06 : once ? 0.07 : 0.12), once,
      });
      if (ms) setTimeout(() => foe.state === state && setFoe("idle"), ms);
    }

    /* ---------- Effects ---------- */
    function spawn(className, styles, lifetime) {
      const el = document.createElement("div");
      el.className = className;
      Object.assign(el.style, styles);
      room.appendChild(el);
      setTimeout(() => el.remove(), lifetime);
      return el;
    }

    /* A one-shot effect sheet drawn over the monster. */
    function burst(name, frames, frameW, frameH, scale, ms, filter = "") {
      const a = foeBox.getBoundingClientRect();
      const r = room.getBoundingClientRect();
      const el = spawn(
        "fx-burst",
        {
          left: `${a.left - r.left + a.width / 2}px`,
          bottom: `${r.bottom - a.bottom + a.height * 0.25}px`,
          width: `${frameW}px`,
          height: `${frameH}px`,
          backgroundImage: `url(assets/sprites/${name}.png)`,
          transform: `translate(-50%,0) scale(${scale})`,
          animation: `sheet-run ${ms}ms steps(${frames},jump-none) 1 forwards`,
          filter,
        },
        ms + 80
      );
      el.style.setProperty("--w", `${(frames - 1) * frameW}px`);
    }

    function impact(big) {
      burst("imp", 4, 64, 48, big ? 7 : 5, 450);
      if (big) burst("wh", 19, 64, 48, 8, 950, "sepia(1) saturate(6) hue-rotate(-25deg)");
    }

    /* An arrow or spell. `dx` moves it across the arena; `once` plays the sheet a single time. */
    function missile(url, [w, h, frames], scale, x, y, dx, ms, once) {
      const el = spawn(
        "fx-missile",
        { left: `${x}px`, bottom: `${y}px`, width: `${w}px`, height: `${h}px`, backgroundImage: `url(${url})`, scale },
        ms
      );
      if (frames > 1) {
        el.style.setProperty("--w", `${(frames - 1) * w}px`);
        el.style.animation = `sheet-run ${ms}ms steps(${frames},jump-none) ${once ? 1 : "infinite"} forwards`;
      }
      if (dx < 0) el.style.scale = `${-scale} ${scale}`; // the sheets face right
      if (dx) el.animate([{ translate: "0 0" }, { translate: `${dx}px 0` }], { duration: ms, fill: "forwards" });
    }

    const shake = () => restartClass(room, "is-shaking");
    const nudge = (el, px) => {
      if (!CL.reduced()) el.animate([{ translate: "0 0" }, { translate: `${px}px 0` }, { translate: "0 0" }], { duration: 280, easing: "steps(4)" });
    };

    /* Dust behind a running monster. Flying monsters leave none. */
    function kickDust(duration) {
      if (CL.reduced() || duration < 80 || FLYERS.has(foe.key)) return;
      const every = 65;
      let count = 0;
      const timer = setInterval(() => {
        if (++count > duration / every) return clearInterval(timer);
        const r = room.getBoundingClientRect();
        const m = foeBox.getBoundingClientRect();
        spawn("fx-dust", { left: `${m.right - r.left - 8}px`, bottom: `${r.bottom - m.bottom + 2}px` }, 380).animate(
          [{ translate: "0 0", opacity: 0.9, scale: 1 }, { translate: "16px -12px", opacity: 0, scale: 2 }],
          { duration: 380, easing: "steps(4)" }
        );
      }, every);
    }

    /* ---------- Choreography ---------- */
    /* ---------- Hero attacks ---------- */
    const later = (ms, fn) => setTimeout(fn, ms);
    let lastMove = "";
    const pickMove = (moves) => {
      const names = Object.keys(moves).filter((n) => n !== lastMove);
      lastMove = names[Math.floor(Math.random() * names.length)];
      return moves[lastMove]();
    };

    /* Positions on the arena, from the left and bottom. */
    function spots() {
      const r = room.getBoundingClientRect();
      const h = heroBox.getBoundingClientRect();
      const m = foeBox.getBoundingClientRect();
      return {
        r,
        hero: { x: h.left - r.left + h.width / 2, y: r.bottom - h.top - h.height / 2 },
        foe: { x: m.left - r.left + m.width / 2, y: r.bottom - m.top - m.height / 2, top: r.bottom - m.top, floor: r.bottom - m.bottom },
        gap: Math.max(0, m.left - h.right - 34 * arenaScale()),
      };
    }

    /* A blow lands on the monster. `big` is for finishers. */
    function hitFoe(color, big) {
      const { foe: f } = spots();
      setFoe("hurt", 350);
      impact(false);
      sound.beep(big ? 120 : 220, big ? 0.2 : 0.08, "sawtooth");
      if (CL.reduced()) return;
      shake();
      nudge(foeBox.parentNode, big ? 30 : 14);
      for (let i = 0, n = big ? 24 : 10; i < n; i++) {
        const angle = (i / n) * Math.PI * 2;
        const reach = (big ? 90 : 45) + Math.random() * 30;
        mote(f.x, f.y, Math.cos(angle) * reach, -Math.sin(angle) * reach, i % 3 ? color : "#fff", big ? 9 : 6, 450);
      }
      foeBox.parentNode.animate([{ filter: "brightness(3)" }, { filter: "none" }], { duration: 250 });
    }

    function fxBox(styles, frames, ms) {
      spawn("", { position: "absolute", zIndex: 6, pointerEvents: "none", ...styles }, ms).animate(frames, { duration: ms, fill: "forwards" });
    }
    const slash = (x, y, angle, color) =>
      fxBox({ left: `${x - 70}px`, bottom: `${y - 4}px`, width: "140px", height: "8px", background: `linear-gradient(90deg, transparent, ${color}, #fff, transparent)`, rotate: `${angle}deg` },
        [{ scale: "0 1" }, { scale: "1.3 1.4", offset: 0.4 }, { scale: "1.4 0", opacity: 0 }], 260);

    /* Runs `strikes(distance)` next to the monster, then returns home. `strikes` gives the time of its last hit. */
    function melee(approach, strikes) {
      const slot = heroBox.parentNode;
      const distance = CL.reduced() ? 0 : spots().gap;
      let go = null;
      if (distance && approach.walk) setHero("walk");
      if (distance) go = slot.animate(approach.frames(distance), { duration: approach.ms, fill: "forwards", easing: approach.easing || "linear" });
      const arrive = distance ? approach.ms : 0;
      const last = arrive + strikes(arrive);
      later(last + 180, () => {
        if (!go) return setHero("idle");
        setHero("walk", 0, true);
        slot.animate([{ translate: `${distance}px 0` }, { translate: "0 0" }], { duration: 300, easing: "ease-out" }).onfinish = () => {
          if (heroState === "walk") setHero("idle");
        };
        go.cancel();
      });
      return last;
    }
    const run = { walk: true, ms: 380, frames: (d) => [{ translate: "0 0" }, { translate: `${d}px 0` }] };

    const SWORD = {
      /* Three quick cuts */
      combo: () =>
        melee(run, (start) => {
          [0, 1, 2].forEach((i) => {
            later(start + i * 280, () => setHero("atk"));
            later(start + i * 280 + 220, () => {
              const { foe: f } = spots();
              slash(f.x, f.y, [35, -35, 0][i], "#8fe3ff");
              hitFoe("#8fe3ff", i === 2);
            });
          });
          return 780;
        }),
      /* Jumps high and slams down */
      leap: () =>
        melee({ ms: 520, frames: (d) => [{ translate: "0 0" }, { translate: `${d * 0.6}px -120px`, offset: 0.6 }, { translate: `${d}px 0` }] }, (start) => {
          later(Math.max(0, start - 200), () => setHero("atk"));
          later(start + 40, () => {
            const { foe: f } = spots();
            fxBox({ left: `${f.x - 60}px`, bottom: `${f.floor - 10}px`, width: "120px", height: "24px", border: "5px solid #ffd35c", borderRadius: "50%" },
              [{ scale: 0.2, opacity: 1 }, { scale: 2.4, opacity: 0 }], 450);
            hitFoe("#ffd35c", true);
          });
          return 40;
        }),
      /* Flashes through with afterimages */
      dash: () =>
        melee({ ms: 220, frames: run.frames, easing: "ease-in" }, (start) => {
          const home = spots();
          if (!CL.reduced())
            for (let i = 1; i < 6; i++)
              fxBox({ left: `${home.hero.x + (home.gap * i) / 6 - 14}px`, bottom: `${home.hero.y - 40}px`, width: "28px", height: "70px", background: "#8fe3ff", filter: "blur(4px)" },
                [{ opacity: 0.7 }, { opacity: 0 }], 200 + i * 60);
          later(start, () => setHero("atk"));
          later(start + 260, () => {
            const { foe: f } = spots();
            slash(f.x, f.y, -20, "#fff");
            slash(f.x, f.y, 20, "#ff6b6b");
            hitFoe("#ff6b6b", true);
          });
          return 260;
        }),
      /* Throws a wave of light from the blade */
      wave: () => {
        const { hero, foe: f } = spots();
        setHero("atk", 500);
        later(260, () => {
          sound.beep(600, 0.2, "triangle");
          if (CL.reduced()) return;
          fxBox({ left: `${hero.x}px`, bottom: `${f.y - 50}px`, width: "40px", height: "100px", borderRight: "10px solid #bff4ff", borderRadius: "50%", filter: "drop-shadow(0 0 8px #3ad0ff)" },
            [{ translate: "0 0", scale: 0.5 }, { translate: `${f.x - hero.x - 30}px 0`, scale: 1.3 }], 320);
        });
        later(580, () => hitFoe("#8fe3ff", true));
        return 580;
      },
    };

    /* One arrow from (x1, y1) to (x2, y2). */
    function arrow(x1, y1, x2, y2, size, ms, glow) {
      const angle = (Math.atan2(y1 - y2, x2 - x1) * 180) / Math.PI;
      fxBox({ left: `${x1 - 12}px`, bottom: `${y1 - 3}px`, width: "24px", height: "5px", background: "url(assets/heroes/arrow.png)", imageRendering: "pixelated",
        rotate: `${angle}deg`, scale: `${size}`, filter: glow ? `drop-shadow(0 0 4px ${glow}) drop-shadow(0 0 4px ${glow})` : "none" },
        [{ translate: "0 0" }, { translate: `${x2 - x1}px ${y1 - y2}px` }], ms);
    }
    const loose = (at, size, glow, ms = 200) => {
      later(at, () => {
        const { hero, foe: f } = spots();
        sound.beep(700, 0.08);
        arrow(hero.x + 20, hero.y, f.x, f.y, size, ms, glow);
      });
    };

    const BOW = {
      triple: () => {
        [0, 1, 2].forEach((i) => {
          later(i * 260, () => setHero("atk", 260));
          loose(200 + i * 260, 3);
          later(400 + i * 260, () => hitFoe("#fff0a0", i === 2));
        });
        return 920;
      },
      /* Arrows fall from the sky */
      rain: () => {
        setHero("atk", 650);
        later(440, () => {
          const { hero, r } = spots();
          arrow(hero.x, hero.y, hero.x + 120, r.height + 40, 3, 220);
        });
        for (let i = 0; i < 9; i++) {
          later(720 + i * 60, () => {
            const { foe: f, r } = spots();
            const x = f.x + ((i * 37) % 100) - 50;
            arrow(x - 60, r.height + 30, x, f.y, 2.5, 240, "#bff4ff");
          });
          if (i % 3 === 0) later(960 + i * 60, () => hitFoe("#bff4ff", false));
        }
        later(1500, () => hitFoe("#bff4ff", true));
        return 1500;
      },
      /* Draws long, then one huge arrow */
      power: () => {
        setHero("atk", 900);
        const { hero } = spots();
        for (let i = 0; i < 16; i++)
          later(i * 30, () => {
            const a = i * 2.4;
            mote(hero.x + 20 + Math.cos(a) * 55, hero.y + Math.sin(a) * 55, -Math.cos(a) * 55, Math.sin(a) * 55, "#7dffb0", 7, 250);
          });
        loose(620, 6, "#7dffb0", 180);
        later(800, () => hitFoe("#7dffb0", true));
        return 800;
      },
      /* A burning arrow that explodes */
      fire: () => {
        setHero("atk", 650);
        loose(440, 4, "#ff7a1a", 260);
        later(700, () => {
          const { foe: f } = spots();
          const hit = SPELLS.fireball[1];
          missile("assets/fx/fireball-impact.png", hit, 3, f.x - hit[0] / 2, f.y - hit[1] / 2, 0, 700, true);
          hitFoe("#ff8a2a", true);
        });
        return 700;
      },
    };

    function rangedAttack() {
      if (weapon === "bow") return pickMove(BOW);
      const r = room.getBoundingClientRect();
      const h = heroBox.getBoundingClientRect();
      const m = foeBox.getBoundingClientRect();
      const x = h.right - r.left - 20;
      const y = r.bottom - h.bottom + h.height * 0.3;
      const target = m.left + m.width / 2 - r.left;
      const dx = target - x - 30;
      const choices = Object.keys(SPELLS).filter((name) => name !== lastSpell);
      lastSpell = choices[Math.floor(Math.random() * choices.length)];
      const [flight, hit] = SPELLS[lastSpell];
      const spell = lastSpell;
      setHero("atk", 640);
      later(380, () => {
        sound.beep(880, 0.25, "triangle");
        missile(`assets/fx/${spell}-flight.png`, flight, 2.5, x, y, dx, 350);
      });
      later(730, () => {
        hitFoe(SPELL_COLORS[spell], true);
        missile(`assets/fx/${spell}-impact.png`, hit, 2.5, target - hit[0] / 2, y, 0, 750, true);
      });
      return 730;
    }

    const SPELL_COLORS = {
      fireball: "#ff8a2a", "ice-shard": "#8fe3ff", "lightning-bolt": "#ffe94d",
      "arcane-bolt": "#d27bff", "holy-lance": "#fff0a0", "water-bolt": "#4aa8ff",
    };

    /* A square of light that moves by (dx, dy) and fades. x and y are its centre, from the left and bottom. */
    function mote(x, y, dx, dy, color, size, ms) {
      spawn("", {
        position: "absolute", left: `${x - size / 2}px`, bottom: `${y - size / 2}px`, width: `${size}px`, height: `${size}px`,
        background: color, boxShadow: `0 0 8px ${color}`, zIndex: 6, pointerEvents: "none",
      }, ms).animate([{ translate: "0 0", opacity: 1 }, { translate: `${dx}px ${dy}px`, opacity: 0 }], { duration: ms, easing: "ease-out", fill: "forwards" });
    }

    /* The spell reaches the hero: burst on the body, flash, knockback. */
    function strikeHero(spell, hit, x, y) {
      const color = SPELL_COLORS[spell];
      missile(`assets/fx/${spell}-impact.png`, hit, 2.8 * arenaScale(), x - hit[0] / 2, y - hit[1] / 2, 0, 700, true);
      setHero("hurt", 500);
      sound.beep(160, 0.18, "sawtooth");
      if (CL.reduced()) return;
      shake();
      for (let i = 0; i < 22; i++) {
        const angle = (i / 22) * Math.PI * 2;
        const reach = 50 + Math.random() * 60;
        mote(x, y, Math.cos(angle) * reach, -Math.sin(angle) * reach, i % 4 ? color : "#fff", 5 + (i % 3) * 2, 550);
      }
      const slot = heroBox.parentNode;
      slot.animate([{ translate: "0 0" }, { translate: "-28px -8px" }, { translate: "-18px 0" }, { translate: "0 0" }], { duration: 450, easing: "ease-out" });
      slot.animate(
        [{ filter: "brightness(4)" }, { filter: `drop-shadow(0 0 12px ${color}) brightness(1.6)` }, { filter: "none" }, { filter: `drop-shadow(0 0 10px ${color})` }, { filter: "none" }],
        { duration: 600 }
      );
      spawn("", { position: "absolute", inset: 0, background: color, zIndex: 5, pointerEvents: "none" }, 250)
        .animate([{ opacity: 0.45 }, { opacity: 0 }], { duration: 250, fill: "forwards" });
    }

    /* Plays the monster's own attack effect, stretched or carried until it reaches the hero.
       Returns the ms until it lands. */
    function ownAttack(spell, hit, [mode, left, top, right, bottom, first, last]) {
      const data = MONSTERS[foe.key];
      const FRAME = 150; // slower than the body's usual 70ms, so the attack can be followed
      setFoe("atk");
      const body = foeBox.firstElementChild;
      body.firstElementChild.style.animationDuration = `${(data.n.a * FRAME) / 1000}s`;
      const r = room.getBoundingClientRect();
      const a = body.getBoundingClientRect();
      const h = heroBox.getBoundingClientRect();
      const zoom = a.width / data.iw;
      const w = right - left;
      const ht = bottom - top;
      const edge = a.left - r.left - (left - data.x - data.iw) * zoom; // where the effect starts on screen
      const y = a.top - r.top + (top - data.y) * zoom;
      const heroX = h.left - r.left + h.width / 2;
      const heroY = h.top - r.top + h.height / 2;
      const delay = first * FRAME;
      const time = Math.max(5, last - first + 1) * FRAME;
      const arrive = mode === "ground" ? 0.35 : 0.7;

      setTimeout(() => {
        body.style.clipPath = "inset(-999px 0 -999px -999px)"; // hide the short copy (the body is mirrored)
        const el = spawn("", {
          position: "absolute", left: `${edge}px`, top: `${y}px`, width: `${w}px`, height: `${ht}px`, zIndex: 6, pointerEvents: "none",
          backgroundImage: `url(assets/mon/${foe.key}.png)`, imageRendering: "pixelated", transformOrigin: "0 0",
          transform: `scale(${-zoom}, ${zoom})`, filter: `drop-shadow(0 0 5px ${SPELL_COLORS[spell]})`,
        }, time);
        const at = (i) => `${-(i * data.w + left)}px ${-(data.r.a * data.h + top)}px`;
        const frames = [];
        for (let i = first; i <= last; i++) frames.push({ backgroundPosition: at(i), offset: (i - first) / (last - first + 1), easing: "step-end" });
        frames.push({ backgroundPosition: at(last), offset: 1 });
        el.animate(frames, { duration: time, fill: "forwards" });

        const move = { duration: time * arrive, fill: "forwards", easing: "ease-in" };
        if (mode === "beam") {
          const stretch = Math.max(1, (edge - heroX) / (w * zoom));
          el.animate([{ transform: `scale(${-zoom}, ${zoom})` }, { transform: `scale(${-zoom * stretch}, ${zoom})` }], move);
        } else if (mode === "ground") {
          el.style.translate = `${heroX - (edge - (w * zoom) / 2)}px ${h.bottom - r.top - (y + ht * zoom)}px`;
        } else {
          el.animate([{ translate: "0 0" }, { translate: `${heroX - (edge - w * zoom)}px ${heroY - (y + (ht * zoom) / 2)}px` }], move);
        }
      }, delay);

      const lands = delay + time * arrive;
      setTimeout(() => strikeHero(spell, hit, heroX, r.height - heroY), lands);
      return lands;
    }

    /* A long-range attack: charge, release, hit. The monster never leaves its spot. Returns the total time in ms. */
    function monsterCast([spell, how]) {
      const r = room.getBoundingClientRect();
      const h = heroBox.getBoundingClientRect(); // the hero's hitbox: the sprite without its empty margins
      const m = foeBox.getBoundingClientRect();
      const [flight, hit] = SPELLS[spell];
      const color = SPELL_COLORS[spell];
      const strike = how === "strike";
      const calm = CL.reduced();
      const scale = 2.5 * arenaScale();
      const charge = 420;
      const travel = strike ? 300 : 460;
      const from = { x: m.left - r.left + m.width * 0.2, y: r.bottom - m.top - m.height / 2 };
      const to = { x: h.left - r.left + h.width / 2, y: r.bottom - h.top - h.height / 2 };
      foe.running = true; // keeps the melee lunge off
      foe.reversed = false;
      sound.beep(420, 0.35, "triangle");
      if (OWN_FX[foe.key] && !calm) {
        const lands = ownAttack(spell, hit, OWN_FX[foe.key]);
        const done = Math.max(lands + 750, MONSTERS[foe.key].n.a * 150);
        setTimeout(() => {
          foe.running = false;
          setFoe("idle");
        }, done);
        return done + 80;
      }
      setFoe("atk");

      /* Charge: light gathers at the caster, or around the hero's feet for a strike */
      const at = strike ? { x: to.x, y: r.bottom - h.bottom + 4 } : from;
      if (!calm) {
        for (let i = 0; i < 18; i++) {
          setTimeout(() => {
            const angle = Math.random() * Math.PI * 2;
            const dx = Math.cos(angle) * 45;
            const dy = Math.sin(angle) * (strike ? 10 : 45);
            mote(at.x + dx, at.y + dy, -dx, strike ? -40 : dy, color, 6, 260);
          }, i * 20);
        }
      }

      setTimeout(() => {
        sound.beep(900, 0.12);
        if (calm) return;
        if (strike) {
          /* A column of magic drops from the sky onto the hero */
          const top = r.height - (r.bottom - h.bottom);
          spawn("", {
            position: "absolute", left: `${to.x - 20}px`, top: 0, width: "40px", height: `${top}px`, zIndex: 6, pointerEvents: "none",
            background: `linear-gradient(90deg, transparent, ${color}, #fff, ${color}, transparent)`, transformOrigin: "50% 0",
          }, travel + 220).animate(
            [{ scale: "0.3 0", opacity: 1 }, { scale: "1 1", opacity: 1, offset: 0.55 }, { scale: "0.1 1", opacity: 0 }],
            { duration: travel + 220, fill: "forwards" }
          );
          return;
        }
        /* A bolt flies from the caster into the hero, its front edge stopping on the body */
        const [w, ht, frames] = flight;
        const dx = to.x + w * scale * 0.3 - from.x;
        const dy = from.y - to.y; // screen pixels, downwards
        const el = spawn("fx-missile", {
          left: `${from.x - w / 2}px`, bottom: `${from.y - ht / 2}px`, width: `${w}px`, height: `${ht}px`,
          backgroundImage: `url(assets/fx/${spell}-flight.png)`, scale: `${-scale} ${scale}`, zIndex: 6,
          filter: `drop-shadow(0 0 6px ${color})`,
        }, travel);
        el.style.setProperty("--w", `${(frames - 1) * w}px`);
        el.style.animation = `sheet-run 320ms steps(${frames},jump-none) infinite`;
        el.animate([{ translate: "0 0" }, { translate: `${dx}px ${dy}px` }], { duration: travel, easing: "cubic-bezier(.45,0,.9,.6)", fill: "forwards" });
        for (let i = 1; i < 12; i++) {
          const t = i / 12;
          setTimeout(() => mote(from.x + dx * t * t, from.y - dy * t * t, 20 + Math.random() * 20, (Math.random() - 0.5) * 30, color, 6, 300), travel * t);
        }
      }, charge);

      setTimeout(() => strikeHero(spell, hit, to.x, to.y), charge + travel);
      setTimeout(() => {
        foe.running = false;
        setFoe("idle");
      }, Math.round((MONSTERS[foe.key].n.a || 6) * 70));
      return charge + travel + 750;
    }

    /* A wrong answer: a caster casts; anyone else runs at the hero, strikes and backs off. Returns the total time in ms. */
    function monsterAttack() {
      if (CASTERS[foe.key]) return monsterCast(CASTERS[foe.key]);
      const slot = foeBox.parentNode;
      const h = heroBox.getBoundingClientRect();
      const m = foeBox.getBoundingClientRect();
      const distance = CL.reduced() ? 0 : Math.max(0, m.left - h.right - 14 * arenaScale());
      const run = distance ? Math.round(Math.min(560, Math.max(280, distance * 2.6))) : 0;
      const swing = Math.round((MONSTERS[foe.key].n.a || 6) * 70);
      foe.running = distance > 0;
      foe.reversed = false;
      let go = null;
      if (distance) {
        setFoe("walk");
        go = slot.animate([{ translate: "0 0" }, { translate: `${-distance}px 0` }], { duration: run, easing: "cubic-bezier(.3,0,.7,1)", fill: "forwards" });
        kickDust(run);
      }
      setTimeout(() => setFoe("atk"), run);
      setTimeout(() => {
        setHero("hurt", 350);
        shake();
        nudge(heroBox.parentNode, -14);
        sound.beep(160, 0.1, "sawtooth");
      }, run + Math.round(swing * 0.55));
      setTimeout(() => {
        foe.running = false;
        if (!go) return setFoe("idle");
        foe.reversed = true;
        setFoe("walk");
        slot.animate([{ translate: `${-distance}px 0` }, { translate: "0 0" }], { duration: Math.round(run * 0.9), easing: "ease-out" }).onfinish = () => {
          foe.reversed = false;
          if (foe.state === "walk") setFoe("idle");
        };
        go.cancel();
        kickDust(run * 0.9);
      }, run + swing);
      return run + swing + Math.round(run * 0.9) + 80;
    }

    return {
      heroes: HEROES,
      heroPreview: (id) => heroHTML(id, "idle", 0.8),
      setWeapon(id) {
        weapon = HEROES[id] ? id : "sword";
      },

      /* Put a new floor on stage. */
      setFloor({ tower, zone, monster, boss, index, cleared, entering }) {
        $("speech").hidden = true;
        foe = { key: monster, boss, glow: index, height: (boss ? 225 : 135 + zone * 20) * arenaScale(), state: "idle", running: false, reversed: false };
        room.classList.remove("is-shaking", "is-entering", "is-climbing", "boss-entry");
        if (entering) room.classList.add("is-entering");
        if (boss && !cleared) room.classList.add("boss-entry");
        setFoe("idle");
        setHero("idle");
        const key = `${tower}-${zone}`;
        if (key !== backdrop) {
          backdrop = key;
          $("scene").style.backgroundImage = `url(assets/bg/${key}.webp)`;
          $("scene").style.backgroundPosition = `center ${BACKDROP_Y[key] ?? 90}%`;
        }
      },

      heroAttack: () => (weapon === "sword" ? pickMove(SWORD) : rangedAttack()),
      monsterAttack,
      monsterDies: () => setFoe("death"),
      heroDies: () => setHero("death"),
      climb() {
        room.classList.add("is-climbing");
        setHero("walk");
      },
      impact,

      /* The monster's speech bubble */
      taunt(text) {
        const bubble = $("taunt");
        bubble.textContent = text;
        bubble.classList.add("on");
        clearTimeout(tauntTimer);
        tauntTimer = setTimeout(() => bubble.classList.remove("on"), 2200);
      },
      /* The hero's victory line */
      heroSpeak() {
        const lines = HEROES[weapon].lines;
        const speech = $("speech");
        speech.textContent = lines[Math.floor(Math.random() * lines.length)];
        speech.hidden = false;
        clearTimeout(speechTimer);
        speechTimer = setTimeout(() => (speech.hidden = true), 3500);
      },
      damage(amount) {
        const el = $("damage");
        el.textContent = "-" + amount;
        restartClass(el, "on");
      },
      banner(text) {
        const el = $("banner");
        el.textContent = text;
        restartClass(el, "on");
      },
    };
  };
})();
