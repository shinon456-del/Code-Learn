/* Code Quest rules: three 50-floor towers. Read the quest, write code, attack; a correct answer defeats the monster.
   Floors are in data/towers.js, hints in data/hints.js. quest-stage.js draws, quest-audio.js plays sound.

   Saved game (localStorage "codelearn.tower2"):
   w last tower, wp hero, tw.{html,css,js} = { cl: floors cleared, cur: floor open }, xp, streak, badges, mute, nomusic */
(() => {
  "use strict";
  const { esc, clamp, store, KEY, toast, INFINITE_LOOP, TOWER_KEYS, FLOORS_PER_TOWER } = CL;
  const TOWERS = window.TOWERS;
  const $ = (id) => document.getElementById(id);

  const ZONES = ["Easy", "Medium", "Hard"];
  const zoneOf = (floor) => (floor <= 20 ? 0 : floor <= 40 ? 1 : 2);
  const isBoss = (floor) => floor % 10 === 0;
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const RANKS = [[150, "Grand Champion"], [100, "Web Wizard"], [60, "Code Knight"], [30, "Tag Apprentice"], [0, "Novice Web Hero"]];
  const TAUNTS = ["Your code is wrong!", "Ha! Check your spelling!", "You shall not pass!", "Did you close it?", "Bug detected, hero!"];
  const STARTER = "<!-- Write your code below -->\n";
  const SKILL = { html: "HTML structure", css: "CSS design", js: "JavaScript behavior" };
  const TAKEAWAY = {
    html: "HTML tags give content its structure and meaning.",
    css: "CSS rules control how elements look and how a page is arranged.",
    js: "JavaScript runs instructions and responds to events or data.",
  };
  const HINT_LABELS = ["Need a hint?", "Show a clearer clue", "Show a worked example", "Hints used"];

  /* ---------- Saved game ---------- */
  const game = { w: "", tw: { html: { cl: 0, cur: 1 }, css: { cl: 0, cur: 1 }, js: { cl: 0, cur: 1 } }, xp: 0, streak: 0, badges: [], mute: 0 };
  const saved = store.get(KEY.tower);
  if (saved) Object.assign(game, saved);
  else {
    const old = store.get(KEY.oldTower); // the first version only had an HTML tower
    if (old) {
      game.tw.html = { cl: Math.min(FLOORS_PER_TOWER, old.cl || 0), cur: old.cur || 1 };
      Object.assign(game, { xp: old.xp || 0, streak: old.streak || 0, badges: old.badges || [], mute: old.mute || 0 });
    }
  }
  const total = () => TOWER_KEYS.reduce((n, k) => n + game.tw[k].cl, 0);
  function save() {
    store.set(KEY.tower, game);
    CL.syncMissions(game.tw.html.cl); // the core missions are HTML floors 5, 10 and 15
    CL.save();
  }

  const BADGES = [
    ["First Blood", () => total() >= 1],
    ["Boss Slayer", () => total() >= 10],
    ["Perfect x5", () => game.streak >= 5],
    ["HTML Champion", () => game.tw.html.cl >= 50],
    ["CSS Champion", () => game.tw.css.cl >= 50],
    ["JS Champion", () => game.tw.js.cl >= 50],
    ["Triple Crown", () => total() >= 150],
  ];

  /* ---------- The floor being played ---------- */
  let tower = "html";
  let floor = 1;
  let hearts = 3;
  let misses = 0;
  let busy = false; // an answer is being checked or animated: navigation waits
  let previewOnly = false; // looking ahead: nothing is recorded
  let hintLevel = 0;
  let hintBlocks = [];
  let lastPreview = null;
  let previewTimer;

  const editor = CL.editor($("code"));
  const sound = CL.createSound(() => ({ tower, floor, muted: game.mute, musicOff: game.nomusic, playing: !$("game").hidden }));
  const stage = CL.createStage({ sound });

  const bringIntoView = (id, block) => $(id).scrollIntoView({ block, behavior: CL.reduced() ? "auto" : "smooth" });
  /* task, starter code, rules, and (JavaScript only) actions to run before checking */
  const floorData = () => TOWERS[tower].F[floor - 1];

  /* ---------- Monsters ---------- */
  function monsterFor(k, n) {
    const index = TOWERS[k].off + n - 1; // 0 to 149 across the three towers
    const towerNo = Math.floor(index / FLOORS_PER_TOWER);
    if (isBoss(n)) return window.MONSTER_BOSSES[towerNo][n / 10 - 1];
    const pool = window.MONSTER_POOLS[zoneOf(n)];
    return pool[(n - 1 + towerNo * 5) % pool.length];
  }
  /* The floor name keeps its topic word and ends with the real monster's name. */
  function floorName(k, n) {
    const monster = window.MONSTERS[monsterFor(k, n)].nm;
    if (isBoss(n)) return monster;
    const words = TOWERS[k].N[n - 1].split(" ");
    return words.length > 1 ? [...words.slice(0, -1), monster].join(" ") : monster;
  }

  /* ---------- Checking code ----------
     A rule is a string ("h1", "li>=3", "p~Hello", "a@href~example"), a [RegExp, message] pair,
     { log: RegExp, m: message } for console output, or a function. Returns what is wrong, or 0. */
  function problemWith(doc, raw, rule, logs) {
    if (typeof rule === "function") return rule(doc, raw, logs) || 0;
    if (Array.isArray(rule)) return rule[0].test(raw) ? 0 : rule[1];
    if (rule.log) return rule.log.test(logs.join("\n")) ? 0 : rule.m;
    const [, selector, min, text, attr, attrText] = rule.match(/^([^~@>]+?)(?:>=(\d+)|~(.*)|@(\w+)(?:~(.*))?)?$/);
    let found;
    try {
      found = [...doc.querySelectorAll(selector)];
    } catch {
      return 0;
    }
    if (min) return found.length >= Number(min) ? 0 : `You need at least ${min} <${selector}> (you have ${found.length}).`;
    if (text !== undefined) return found.some((el) => el.textContent.toLowerCase().includes(text.toLowerCase())) ? 0 : `The ${selector} should contain the words "${text}".`;
    if (attr) {
      const ok = found.some((el) => {
        const value = el.getAttribute(attr);
        return value !== null && value.toLowerCase().includes((attrText || "").toLowerCase()) && (attrText !== undefined || value.trim() !== "");
      });
      return ok ? 0 : `Give your ${selector} a ${attr} attribute${attrText ? ` containing "${attrText}"` : " with a value"}.`;
    }
    return found.length ? 0 : `Add a <${selector.replace(/\[.*/, "")}> element${/\s/.test(selector) ? ` (${selector})` : ""}.`;
  }

  /* JavaScript runs in a sandboxed frame with no access to this page. The harness sends back the page and console. */
  const harness = (check, id) =>
    `<script>/*${id}*/(function(){var L=[],E=null;console.log=console.error=console.warn=console.info=function(){L.push([].slice.call(arguments).map(function(a){try{return typeof a=="object"?JSON.stringify(a):String(a)}catch(e){return String(a)}}).join(" "))};window.onerror=function(m){E=m;return true};addEventListener("load",function(){setTimeout(function(){try{${check || ""}}catch(e){E=E||String(e)}setTimeout(function(){parent.postMessage({id:"${id}",html:document.documentElement.outerHTML,logs:L,err:E},"*")},250)},30)})})()<\/script>`;
  const sandbox = $("sandbox");
  const pending = {};
  let runCount = 0;
  addEventListener("message", (e) => {
    const m = e.data;
    if (m && m.id && pending[m.id] && e.source === sandbox.contentWindow) {
      pending[m.id](m);
      delete pending[m.id];
    }
  });
  function runJS(code, check) {
    return new Promise((resolve) => {
      const id = "r" + ++runCount;
      pending[id] = resolve;
      setTimeout(() => {
        if (!pending[id]) return;
        delete pending[id];
        resolve({ timeout: true, logs: [], err: null, html: "" });
      }, 3000);
      sandbox.srcdoc = harness(check, id) + code;
    });
  }
  function showConsole(result) {
    const out = $("console");
    out.textContent = ((result.logs || []).join("\n") || "(no console output)") + (result.err ? "\nError: " + result.err : "");
    out.classList.toggle("is-error", Boolean(result.err));
  }
  let liveRun = 0;
  async function runLive() {
    const mine = ++liveRun;
    const code = $("code").value;
    if (INFINITE_LOOP.test(code)) return showConsole({ logs: [], err: "while(true) or for(;;) never stops." });
    const result = await runJS(code, "");
    if (mine === liveRun) showConsole(result);
  }

  /* The first thing wrong with the learner's code, or 0 when the floor is solved. */
  async function judge(quiet) {
    const [, , rules, check] = floorData();
    const raw = $("code").value;
    const parse = (html) => new DOMParser().parseFromString(html, "text/html");
    let doc;
    let logs = [];
    if (tower === "js") {
      if (INFINITE_LOOP.test(raw)) return "Careful: while(true) or for(;;) never stops. Add a way to end the loop.";
      const result = await runJS(raw, check);
      if (!quiet) showConsole(result);
      if (result.timeout) return "Your code took too long. Check for a loop that never ends.";
      if (result.err) return "Error in your code: " + result.err;
      doc = parse(result.html);
      logs = result.logs;
    } else doc = parse(raw);
    for (const rule of rules) {
      const problem = problemWith(doc, raw, rule, logs);
      if (problem) return problem;
    }
    return 0;
  }

  /* ---------- Screen updates ---------- */
  function feedback(message, kind = "") {
    $("feedback").textContent = message;
    $("feedback").className = "feedback" + (kind ? " is-" + kind : "");
  }

  function refreshPreview() {
    if (tower === "js") return runLive();
    const code = $("code").value;
    if (code === lastPreview) return;
    lastPreview = code;
    $("preview").srcdoc = code;
  }

  function drawStats() {
    const cleared = game.tw[tower].cl;
    $("rank").textContent = RANKS.find(([min]) => total() >= min)[1];
    $("stat").textContent = `${TOWERS[tower].n}: ${cleared} of ${FLOORS_PER_TOWER} cleared, ${ZONES[zoneOf(Math.min(FLOORS_PER_TOWER, cleared + 1))]} zone${game.streak > 1 ? `, streak x${game.streak}` : ""}`;
    $("xpText").textContent = `${game.xp} XP, level ${1 + Math.floor(game.xp / 200)}`;
    $("xpBar").style.width = (game.xp % 200) / 2 + "%";
    $("badges").innerHTML = BADGES.map(([name]) => `<li class="${game.badges.includes(name) ? "on" : ""}">${name}</li>`).join("");
    $("mute").textContent = "Sound: " + (game.mute ? "off" : "on");
    $("music").textContent = "Music: " + (game.nomusic ? "off" : "on");
    $("hearts").innerHTML = [0, 1, 2].map((i) => `<i class="${i < hearts ? "" : "x"}"></i>`).join("");
    $("hearts").setAttribute("aria-label", `${hearts} of 3 hearts left`);
    [...$("map").children].forEach((button, i) => {
      const n = i + 1;
      const status = n <= cleared ? "done" : n === cleared + 1 ? "next" : "preview";
      button.className = status + (n === floor ? " here" : "");
      button.title = `Floor ${n}, ${status === "done" ? "completed" : status === "next" ? "next quest" : "preview (clear earlier floors to unlock)"}`;
      button.setAttribute("aria-label", button.title);
    });
  }

  function resetHints() {
    hintLevel = 0;
    hintBlocks = [];
    $("hints").hidden = true;
    $("hints").innerHTML = "";
    $("hint").textContent = HINT_LABELS[0];
  }

  function loadFloor(n, entering) {
    resetHints();
    floor = clamp(n, 1, FLOORS_PER_TOWER);
    previewOnly = floor > game.tw[tower].cl + 1;
    game.tw[tower].cur = floor;
    hearts = 3;
    misses = 0;
    busy = false;

    const [task, starter] = floorData();
    const zone = zoneOf(floor);
    const cleared = floor <= game.tw[tower].cl;
    const boss = isBoss(floor);
    clearTimeout(previewTimer);
    editor.set(starter || STARTER);
    $("console").textContent = "Console output appears here.";
    $("console").classList.remove("is-error");
    lastPreview = null;
    refreshPreview();

    stage.setFloor({ tower, zone, monster: monsterFor(tower, floor), boss, index: TOWERS[tower].off + floor - 1, cleared, entering });
    $("arena").dataset.rank = [30, 60, 100, 150].filter((min) => total() >= min).length;
    $("floorLabel").textContent = "Floor " + floor;
    $("zone").textContent = ZONES[zone];
    $("zone").dataset.zone = zone;
    $("monsterName").textContent = floorName(tower, floor);
    $("monsterHp").style.width = cleared ? "0%" : "100%";
    $("climb").hidden = true;
    $("attack").disabled = false;
    if (boss && !cleared) {
      stage.banner(floor === FLOORS_PER_TOWER ? "FINAL BOSS" : "BOSS FLOOR");
      sound.beep(110, 0.5, "sawtooth");
    }
    $("quest").innerHTML = `<p class="quest__head"><b>${previewOnly ? "Preview floor" : boss ? "Boss floor" : "Quest"}</b><span>${SKILL[tower]}</span></p>
      <p>${esc(task.replace(/^(BOSS: |FINAL BOSS: )/, ""))}</p>
      ${previewOnly ? '<p class="quest__preview">Preview mode: explore and test this floor. It will not change your cleared floors or XP.</p>' : ""}`;
    feedback(cleared ? "You already cleared this floor. Replay it for practice." : "");
    drawStats();
    save(); // remember which floor is open
    /* Do not pop up the on-screen keyboard over the arena on phones. */
    if (matchMedia("(pointer: fine)").matches) $("code").focus({ preventScroll: true });
  }

  /* ---------- Attacking ---------- */
  async function attack() {
    if (busy || $("attack").disabled) return;
    busy = true;
    clearTimeout(previewTimer);
    /* JavaScript is checked inside the preview frame itself, so a late preview run must not replace it. */
    if (tower !== "js") refreshPreview();
    $("attack").disabled = true;
    bringIntoView("arena", "nearest"); // the button is below the editor: show the fight
    const problem = await judge(false);
    if (problem) miss(problem);
    else win();
  }

  function miss(problem) {
    sound.beep(140, 0.2, "sawtooth");
    misses++;
    hearts--;
    const duration = stage.monsterAttack();
    stage.taunt(pick(TAUNTS));
    if (hearts > 0) {
      $("attack").disabled = false;
      setTimeout(() => (busy = false), duration);
      const syntax = problem.startsWith("Error in your code") ? "\nCheck brackets, quotes and spelling near the first error." : "";
      feedback(`Not quite yet. ${problem}${syntax}${misses >= 2 ? "\nStuck? Press the Hint button." : ""}`, "no");
    } else {
      game.streak = 0;
      save();
      feedback("Defeated! You ran out of hearts, so you go back to Floor 1. Your cleared floors and XP are kept. Tip: press the Hint button if you are stuck.", "no");
      setTimeout(() => {
        stage.heroDies();
        stage.taunt("Hahaha! Go back!");
      }, duration + 100);
      setTimeout(() => {
        sound.beep(196, 0.5, "sawtooth");
        loadFloor(1);
        save();
        toast("Back to Floor 1. Try again!");
      }, duration + 1900);
    }
    drawStats();
  }

  function win() {
    const hit = stage.heroAttack(); // ms until the blow lands
    sound.beep(300, 0.1);
    const boss = isBoss(floor);
    const firstClear = floor > game.tw[tower].cl && !previewOnly;
    const xp = firstClear ? 10 + zoneOf(floor) * 10 + (boss ? 40 : 0) + (misses ? 0 : 10) : 0;
    if (firstClear) game.streak = misses ? 0 : game.streak + 1;
    const streakBonus = firstClear && !misses ? Math.min(game.streak, 5) * 5 : 0;

    setTimeout(() => {
      $("monsterHp").style.width = "0%";
      stage.damage(100 + floor * 5);
      stage.taunt(boss ? "Impossible!" : "Noooo!");
      stage.monsterDies();
      if (boss) stage.impact(true);
    }, hit + 150);
    setTimeout(stage.heroSpeak, hit + 800);
    setTimeout(() => {
      if (firstClear) {
        game.tw[tower].cl = floor;
        game.xp += xp + streakBonus;
        BADGES.forEach(([name, earned]) => {
          if (game.badges.includes(name) || !earned()) return;
          game.badges.push(name);
          setTimeout(() => toast("Badge unlocked: " + name), 900);
        });
        save();
      }
      sound.fanfare();
      drawStats();
      const learned = floorData()[0].split(/(?<=\.) /)[0].replace(/^(BOSS: |FINAL BOSS: )/, "");
      if (previewOnly) feedback(`Preview complete! You tested ${floorName(tower, floor)}. Your cleared floors and XP were not changed.`, "ok");
      else if (floor === FLOORS_PER_TOWER) feedback(`LEGEND! You cleared all 50 floors of the ${TOWERS[tower].n} and beat ${floorName(tower, floor)}!`, "ok");
      else feedback(`Floor cleared! ${xp ? `+${xp + streakBonus} XP${misses ? "" : " (perfect bonus)"}. ` : ""}You learned: ${learned} ${TAKEAWAY[tower]}`, "ok");
      if (floor < FLOORS_PER_TOWER && !previewOnly) $("climb").hidden = false;
      busy = false;
    }, hit + 900);
  }

  /* ---------- Hints: a nudge, then what is missing, then a worked answer ---------- */
  async function hint() {
    if (busy || hintLevel >= 3) return;
    const texts = window.HINTS && window.HINTS[tower] && window.HINTS[tower][floor - 1];
    if (!texts) return feedback("Read the quest again, one small step at a time.", "ok");
    const [nudge, answer] = texts;
    hintLevel++;
    if (hintLevel === 1) hintBlocks.push(`<p><b>Hint 1.</b> ${esc(nudge)}</p>`);
    else if (hintLevel === 2) {
      busy = true;
      const problem = await judge(true);
      busy = false;
      hintBlocks.push(`<p><b>Hint 2. Here is what your code needs next:</b> ${problem ? esc(problem) : "Your code looks complete. Press Attack!"}</p>`);
    } else {
      const where = tower === "css" && !/<style>/.test(answer) ? "Add this inside your style tag" : tower === "js" ? "Add this inside your script tag" : "Write this";
      hintBlocks.push(`<p><b>Answer.</b> ${where}. Try typing it yourself so you remember it next time:</p><pre>${esc(answer)}</pre>`);
    }
    $("hints").innerHTML = hintBlocks.join("");
    $("hints").hidden = false;
    $("hint").textContent = HINT_LABELS[hintLevel];
    sound.beep(520, 0.08, "triangle");
  }

  /* ---------- Choosing a tower and a hero ---------- */
  window.HERO_ART = () => stage.heroPreview("sword");

  window.SFX = sound.beep;
  /* A blip when pointing at a tower or hero card, and two notes when choosing it. */
  $("cards").addEventListener("pointerover", (e) => {
    const card = e.target.closest(".tower-card");
    if (card && !card.contains(e.relatedTarget) && navigator.userActivation?.hasBeenActive) sound.beep(520, 0.05, "triangle");
  });
  $("cards").addEventListener("click", (e) => {
    if (!e.target.closest(".tower-card")) return;
    sound.beep(392, 0.08);
    setTimeout(() => sound.beep(587, 0.12), 80);
  });

  function showTowers() {
    $("pick").hidden = false;
    $("game").hidden = true;
    $("cards").innerHTML = TOWER_KEYS.map((k) => {
      const cleared = game.tw[k].cl;
      return `<button type="button" class="tower-card" data-tower="${k}" data-lang="${k}">
        <canvas class="keep" width="96" height="150" data-k="${k}" data-cl="${cleared}" aria-hidden="true"></canvas><span class="chip" data-lang="${k}">${TOWERS[k].tag}</span><b class="tower-card__name">${TOWERS[k].n}</b><span>${TOWERS[k].d}</span>
        <span>${cleared} of ${FLOORS_PER_TOWER} floors${cleared >= FLOORS_PER_TOWER ? ", cleared!" : ""}</span><progress max="${FLOORS_PER_TOWER}" value="${cleared}"></progress></button>`;
    }).join("");
  }
  function showHeroes(k) {
    $("cards").innerHTML =
      Object.entries(stage.heroes)
        .map(
          ([id, hero]) => `<button type="button" class="tower-card tower-card--hero" data-hero="${id}" data-tower="${k}">
            <span class="tower-card__art">${stage.heroPreview(id)}</span><b class="tower-card__name">${hero.name}</b><span>${hero.about}</span></button>`
        )
        .join("") + '<button type="button" class="btn pick__back" data-back>Back to towers</button>';
  }

  function enterTower(k) {
    tower = k;
    game.w = k;
    stage.setWeapon(game.wp || "sword");
    $("pick").hidden = true;
    $("game").hidden = false;
    const js = k === "js";
    $("preview").hidden = js;
    sandbox.hidden = $("console").hidden = $("run").hidden = !js;
    $("mapTitle").textContent = `${TOWERS[k].n} map`;
    $("map").innerHTML = Array.from(
      { length: FLOORS_PER_TOWER },
      (_, i) => `<button type="button" data-zone="${zoneOf(i + 1)}" data-floor="${i + 1}">${i + 1}</button>`
    ).join("");
    loadFloor(Math.min(game.tw[k].cur, game.tw[k].cl + 1, FLOORS_PER_TOWER));
    bringIntoView("game", "start");
  }

  /* ---------- Controls ---------- */
  $("cards").addEventListener("click", (e) => {
    if (e.target.closest("[data-back]")) return showTowers();
    const card = e.target.closest(".tower-card");
    if (!card) return;
    if (card.dataset.hero) {
      game.wp = card.dataset.hero;
      enterTower(card.dataset.tower);
    } else showHeroes(card.dataset.tower);
  });
  $("attack").addEventListener("click", attack);
  $("run").addEventListener("click", () => busy || runLive());
  $("hint").addEventListener("click", hint);
  $("climb").addEventListener("click", () => {
    if (busy) return;
    busy = true;
    $("climb").hidden = true;
    sound.beep(330, 0.15);
    stage.climb();
    bringIntoView("game", "start");
    setTimeout(() => loadFloor(floor + 1, true), CL.reduced() ? 0 : 800);
  });
  $("reset").addEventListener("click", () => {
    if (busy) return;
    editor.set(floorData()[1] || STARTER);
    lastPreview = null;
    refreshPreview();
  });
  $("changeTower").addEventListener("click", () => {
    if (busy) return;
    save();
    showTowers();
  });
  $("mute").addEventListener("click", () => {
    game.mute = game.mute ? 0 : 1;
    save();
    drawStats();
    sound.sync();
  });
  $("music").addEventListener("click", () => {
    game.nomusic = game.nomusic ? 0 : 1;
    save();
    drawStats();
    sound.sync();
  });
  $("map").addEventListener("click", (e) => {
    const button = e.target.closest("button");
    if (button && !busy) loadFloor(Number(button.dataset.floor));
  });
  $("code").addEventListener("input", () => {
    clearTimeout(previewTimer);
    previewTimer = setTimeout(() => busy || refreshPreview(), 450);
  });
  $("code").addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      attack();
    }
  });
  /* Pause the sprite animations while the tab is hidden. */
  document.addEventListener("visibilitychange", () => document.documentElement.classList.toggle("is-tab-hidden", document.hidden));

  if (game.w && TOWERS[game.w] && location.hash === "#resume") enterTower(game.w);
  else showTowers();
})();

/* Bring a newly opened hint into view, above the button bar. */
document.getElementById("hint")?.addEventListener("click", () =>
  setTimeout(() => {
    const box = document.getElementById("hints");
    if (!box.hidden) box.scrollIntoView({ block: "center" });
  })
);

/* Opening story: once on the first visit, then from its button. */
(function () {
  const again = document.getElementById("storyAgain");
  if (!again) return;
  let seen;
  try { seen = localStorage.getItem("codelearn-story"); } catch (e) {}
  const play = () => playStory(HERO_ART());
  again.addEventListener("click", play);
  if (!seen && !document.getElementById("pick").hidden) play();
})();
