/* CodeLearn core. Loaded in <head> on every page.
   Holds the settings, the saved data, the one progress formula, the results sync and a few helpers.
   Everything is exposed on window.CL so the page scripts never repeat any of it. */
(() => {
  "use strict";

  /* ---------- Settings: the three values to change for your own class ---------- */
  const CONFIG = {
    /* Google Apps Script web app that receives results (see docs/SHEET-SETUP.md).
       Use "" to keep everything on the device only. */
    SHEET_URL:
      "https://script.google.com/macros/s/AKfycbzHfaV5hzhVAjwkEIsFefsWsgimVeo1efo5Ox81Euc696Mzn6Ej7giVRif9Kk8DjKzwVA/exec",
    /* Optional: the normal link of your Google Sheet. Adds an "Open class sheet" button on teacher.html only. */
    SHEET_VIEW_URL: "",
    /* Keeps curious learners out of the class log on teacher.html. It is readable in the page source,
       so it is a casual barrier and not real security. Change it before you share the site. */
    TEACHER_PASSCODE: "TABANG-TEACHER-2026",
  };

  /* ---------- Saved data (localStorage) ---------- */
  const KEY = {
    state: "codelearn.v5", // lessons, pre-test, assessment, student code, feedback, plan
    tower: "codelearn.tower2", // Code Quest progress
    oldTower: "codelearn.tower", // first Code Quest version, imported once
    log: "codelearn.log", // every learner's pre/post result on this device
    prefs: "codelearn.preferences", // Display settings
    practical: "codelearn.practical", // practical webpage code (plain text)
    practicalDone: "codelearn.practical.complete", // "yes" once the checklist passes (plain text)
    synced: "codelearn.synced", // last progress sent to the sheet (plain text)
    voice: "codelearn.voice", // narrator voice on/off (plain text)
  };

  const store = {
    get(key, fallback = null) {
      try {
        const raw = localStorage.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {
        /* private mode or full storage: the app keeps working without saving */
      }
    },
    getText(key) {
      try {
        return localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    setText(key, value) {
      try {
        localStorage.setItem(key, value);
      } catch {
        /* see above */
      }
    },
    remove(key) {
      try {
        localStorage.removeItem(key);
      } catch {
        /* see above */
      }
    },
  };

  /* ---------- Small helpers ---------- */
  const ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ESCAPES[c]);
  const clamp = (n, min, max) => Math.max(min, Math.min(max, Number(n) || 0));
  /* Code that would freeze the preview. Checked before running a learner's JavaScript. */
  const INFINITE_LOOP = /while\s*\(\s*(true|1)\s*\)|for\s*\(\s*;\s*;\s*\)/;
  const reduced = () =>
    matchMedia("(prefers-reduced-motion: reduce)").matches ||
    document.documentElement.dataset.motion === "off";

  /* Learners type a short code from the teacher (for example BT-017), never a name. */
  const cleanCode = (s) =>
    String(s || "")
      .trim()
      .toUpperCase()
      .replace(/\s+/g, "-")
      .replace(/[^A-Z0-9_-]/g, "")
      .replace(/^-+|-+$/g, "")
      .slice(0, 20);
  const CODE_HELP = "Type your student code (at least 2 characters: letters, numbers or -).";

  function toast(message) {
    let box = document.getElementById("toasts");
    if (!box) {
      box = document.createElement("div");
      box.id = "toasts";
      box.setAttribute("role", "status");
      document.body.append(box);
    }
    const item = document.createElement("p");
    item.className = "toast";
    item.textContent = message;
    box.append(item);
    setTimeout(() => item.remove(), 3200);
  }

  /* A short burst of square confetti. Skipped when the learner asked for less motion. */
  function confetti() {
    if (reduced()) return;
    const colors = ["#e34c26", "#2965f1", "#f0c010", "#2fb26a", "#ffffff"];
    for (let i = 0; i < 40; i++) {
      const bit = document.createElement("i");
      bit.className = "confetti";
      bit.style.background = colors[i % colors.length];
      document.body.append(bit);
      const x = innerWidth / 2 + (Math.random() - 0.5) * 240;
      const y = innerHeight * 0.35;
      const dx = (Math.random() - 0.5) * innerWidth * 0.7;
      const dy = innerHeight * (0.45 + Math.random() * 0.5);
      bit.animate(
        [
          { transform: `translate(${x}px,${y}px) rotate(0)`, opacity: 1 },
          { transform: `translate(${x + dx}px,${y + dy}px) rotate(${Math.random() * 720}deg)`, opacity: 0 },
        ],
        { duration: 1300 + Math.random() * 900, easing: "cubic-bezier(.2,.8,.4,1)" }
      ).onfinish = () => bit.remove();
    }
  }

  /* ---------- Display settings (text size, theme, motion) ----------
     <html data-theme> is always "light" or "dark", so the stylesheet needs only one dark block. */
  const systemDark = matchMedia("(prefers-color-scheme: dark)");
  function applyPrefs(prefs = store.get(KEY.prefs, {})) {
    const root = document.documentElement;
    root.style.setProperty("--font-scale", prefs.scale || 1);
    root.dataset.theme = prefs.theme === "light" || prefs.theme === "dark" ? prefs.theme : systemDark.matches ? "dark" : "light";
    if (prefs.reduce) root.dataset.motion = "off";
    else delete root.dataset.motion;
  }
  applyPrefs(); // runs in <head>, so there is no flash of the wrong theme
  systemDark.addEventListener("change", () => applyPrefs());

  /* ---------- Saved learner state ---------- */
  const state = Object.assign({ lessons: [], missions: [], quiz: null, cur: 0, fb: [], plan: null }, store.get(KEY.state, {}));

  /* Older saves are upgraded once, in place. */
  if (!state.lv2) {
    /* two HTML parts were inserted at positions 5 and 6 */
    const moved = (i) => (i >= 4 ? i + 2 : i);
    state.lessons = (state.lessons || []).map(moved);
    state.cur = moved(state.cur || 0);
    state.lv2 = 1;
  }
  if (state.ev !== 2) {
    /* the 12-question tests replaced a 5-question one, so old scores cannot be compared */
    state.ev = 2;
    delete state.pre;
    delete state.post1;
    state.quiz = null;
  }
  const lessonCount = () => (window.PARTS ? window.PARTS.length : 15);
  if (state.cur >= lessonCount()) state.cur = 0;

  /* Tells the page that progress changed (the header meter listens). */
  const changed = () => document.dispatchEvent(new Event("cl:change"));
  function save() {
    store.set(KEY.state, state);
    changed();
  }
  save();

  /* ---------- Class log: every learner's pre/post result, kept when a device is reset for the next learner ---------- */
  const logKey = (who) => String(who || "").trim().replace(/\s+/g, " ").toLowerCase();
  const log = {
    all: () => store.get(KEY.log, {}),
    record(kind, result) {
      if (!state.who) return;
      const all = log.all();
      const id = logKey(state.who);
      all[id] = all[id] || { name: String(state.who).trim().replace(/\s+/g, " ") };
      all[id][kind] = result;
      store.set(KEY.log, all);
    },
    find: (who) => log.all()[logKey(who)],
  };

  /* ---------- Tower (Code Quest) progress, read-only here; quest.js owns writing it ---------- */
  const TOWER_KEYS = ["html", "css", "js"];
  const FLOORS_PER_TOWER = 50;
  const floorsCleared = () => {
    const tw = (store.get(KEY.tower, {}) || {}).tw || {};
    const per = Object.fromEntries(TOWER_KEYS.map((k) => [k, clamp(tw[k] && tw[k].cl, 0, FLOORS_PER_TOWER)]));
    return { ...per, all: per.html + per.css + per.js };
  };
  /* The three "core missions" are HTML tower floors 5, 10 and 15. */
  const MISSION_FLOORS = [5, 10, 15];
  const syncMissions = (htmlCleared) => {
    state.missions = MISSION_FLOORS.map((n, i) => (htmlCleared >= n ? i : -1)).filter((i) => i >= 0);
  };

  /* ---------- The one progress formula ----------
     lessons + 3 core missions + the assessment + every tower floor + the practical webpage */
  function progress() {
    const floors = floorsCleared();
    const practical = store.getText(KEY.practicalDone) === "yes" ? 1 : 0;
    const total = {
      lessons: lessonCount(),
      missions: MISSION_FLOORS.length,
      quiz: 1,
      floors: FLOORS_PER_TOWER * TOWER_KEYS.length,
      practical: 1,
    };
    const done = {
      lessons: Math.min(total.lessons, new Set(state.lessons).size),
      missions: state.missions.length,
      quiz: state.quiz ? 1 : 0,
      floors: floors.all,
      practical,
    };
    const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);
    return {
      done,
      total,
      floors,
      steps: sum(done),
      stepsTotal: sum(total),
      percent: Math.min(100, Math.round((sum(done) / sum(total)) * 100)),
      complete: sum(done) === sum(total),
    };
  }

  /* What the learner should do next. Used by the home page. */
  function nextStep() {
    const p = progress();
    if (!state.pre && !p.complete) return { href: "pretest.html", label: "Take the pre-test", note: "It shows what you already know." };
    if (p.done.lessons < p.total.lessons) return { href: "lessons.html", label: "Continue the lessons", note: `${p.done.lessons} of ${p.total.lessons} parts done.` };
    if (p.done.missions < p.total.missions) return { href: "lab.html", label: "Play Code Quest", note: "Clear HTML floor 15 to finish the core missions." };
    if (!state.quiz) return { href: "assessment.html", label: "Take the assessment", note: "12 questions and a practical webpage." };
    if (!p.done.practical) return { href: "assessment.html#practical", label: "Build the practical webpage", note: "The last required step." };
    if (p.done.floors < p.total.floors) return { href: "lab.html", label: "Keep climbing the towers", note: `${p.done.floors} of ${p.total.floors} floors cleared.` };
    return { href: "assessment.html", label: "Review your results", note: "Everything is finished." };
  }

  /* ---------- Results sync to the teacher's Google Sheet ----------
     One sender for everything. Test results wait in an outbox until the learner is online.
     Progress is sent as a snapshot whenever it changes. Without SHEET_URL nothing leaves the device. */
  const sheet = {
    enabled: Boolean(CONFIG.SHEET_URL),
    post(records) {
      /* Apps Script answers without CORS headers, so the reply cannot be read: no-cors is intentional. */
      return fetch(CONFIG.SHEET_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(records),
        keepalive: true,
      });
    },
    send(type, data) {
      if (!sheet.enabled) return;
      state.outbox = state.outbox || [];
      state.outbox.push({ type, who: state.who || "", at: new Date().toISOString(), ...data });
      save();
      sheet.flush();
    },
    flush() {
      if (!sheet.enabled || !navigator.onLine || !(state.outbox && state.outbox.length)) return;
      const batch = state.outbox.slice();
      sheet
        .post(batch)
        .then(() => {
          state.outbox = state.outbox.filter((r) => !batch.includes(r));
          save();
        })
        .catch(() => {
          /* stays in the outbox and is retried when the learner is online again */
        });
    },
    snapshot() {
      const who = String(state.who || "").trim();
      if (!who) return null;
      const p = progress();
      const lessonList = [...new Set(state.lessons)].map((i) => i + 1).sort((a, b) => a - b);
      return {
        type: "progress",
        who,
        lessons: lessonList.length,
        lessonList: lessonList.join(","),
        missions: p.done.missions,
        html: p.floors.html,
        css: p.floors.css,
        js: p.floors.js,
        assessment: p.done.quiz,
        practical: p.done.practical,
        xp: Number((store.get(KEY.tower, {}) || {}).xp) || 0,
        overall: p.percent,
      };
    },
    pushProgress(force = false) {
      if (!sheet.enabled || sheet.busy || !navigator.onLine) return;
      const snap = sheet.snapshot();
      if (!snap) return;
      const signature = JSON.stringify(snap);
      if (!force && store.getText(KEY.synced) === signature) return;
      sheet.busy = true;
      sheet
        .post([{ ...snap, at: new Date().toISOString() }])
        .then(() => store.setText(KEY.synced, signature))
        .catch(() => {})
        .then(() => {
          sheet.busy = false;
        });
    },
    /* Learner pages call this once. The teacher page does not, so it never posts progress. */
    autoSync() {
      addEventListener("online", () => {
        sheet.flush();
        sheet.pushProgress();
      });
      addEventListener("pagehide", () => sheet.pushProgress());
      document.addEventListener("visibilitychange", () => document.hidden && sheet.pushProgress());
      setInterval(() => document.hidden || sheet.pushProgress(), 15000);
      setTimeout(() => sheet.pushProgress(), 2500);
      sheet.flush();
    },
  };

  /* "Done. Next learner": send the last progress, then clear this learner's work from the device.
     The class log and any results still waiting to be sent are kept. */
  function nextLearner() {
    if (!confirm("This clears your progress on this device.")) return;
    sheet.pushProgress(true);
    setTimeout(() => {
      [KEY.tower, KEY.oldTower, KEY.practical, KEY.practicalDone, KEY.synced].forEach(store.remove);
      store.set(KEY.state, { lessons: [], missions: [], quiz: null, cur: 0, fb: [], plan: null, lv2: 1, ev: 2, outbox: state.outbox || [] });
      location.reload();
    }, 500);
  }

  window.CL = {
    CONFIG,
    KEY,
    store,
    state,
    save,
    changed,
    log,
    esc,
    clamp,
    reduced,
    cleanCode,
    CODE_HELP,
    INFINITE_LOOP,
    toast,
    confetti,
    applyPrefs,
    progress,
    nextStep,
    syncMissions,
    TOWER_KEYS,
    FLOORS_PER_TOWER,
    MISSION_FLOORS,
    sheet,
    nextLearner,
  };
})();
