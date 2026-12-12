/* CodeLearn progress sync: sends each learner's progress (lessons, missions, tower floors, assessment) to the
   teacher's Google Sheet "Progress" tab. It only runs once the learner has entered a student code (pre-test).
   Set SHEET_URL to your deployed Apps Script /exec address (see SHEET-SETUP.md). Leave "" to keep everything on the device. */
(function () {
  "use strict";
  var SHEET_URL = "https://script.google.com/macros/s/AKfycbzHfaV5hzhVAjwkEIsFefsWsgimVeo1efo5Ox81Euc696Mzn6Ej7giVRif9Kk8DjKzwVA/exec";
  window.CL_SHEET_URL = SHEET_URL;

  var SYNCED = "codelearn.synced", busy = false;
  function get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function raw(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function floors(tw, k) { return Math.max(0, Math.min(50, Number(tw && tw[k] && tw[k].cl) || 0)); }

  function snapshot() {
    var s = get("codelearn.v5") || {}, t = get("codelearn.tower2") || {}, tw = t.tw || {};
    var who = String(s.who || "").trim();
    if (!who) return null;
    var lessons = (s.lessons || []).map(function (i) { return Number(i) + 1; }).sort(function (a, b) { return a - b; });
    var missions = (s.missions || []).length, quiz = s.quiz ? 1 : 0, practical = raw("codelearn.practical.complete") === "yes" ? 1 : 0;
    var h = floors(tw, "html"), c = floors(tw, "css"), j = floors(tw, "js");
    var total = (window.PARTS && window.PARTS.length || 15) + 3 + 1 + 150 + 1;
    var done = lessons.length + missions + quiz + h + c + j + practical;
    return { type: "progress", who: who, lessons: lessons.length, lessonList: lessons.join(","), missions: missions,
      html: h, css: c, js: j, assessment: quiz, practical: practical, xp: Number(t.xp) || 0,
      overall: Math.min(100, Math.round(done / total * 100)) };
  }

  function now(force) {
    if (!SHEET_URL || busy || !navigator.onLine) return;
    var snap = snapshot(); if (!snap) return;
    var sig = JSON.stringify(snap);
    if (!force && raw(SYNCED) === sig) return;          // nothing changed since the last send
    busy = true; snap.at = new Date().toISOString();
    fetch(SHEET_URL, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify([snap]), keepalive: true })
      .then(function () { try { localStorage.setItem(SYNCED, sig); } catch (e) {} })
      .catch(function () { /* stays unsent; retried automatically */ })
      .then(function () { busy = false; });
  }

  window.CodeLearnSync = { now: now, snapshot: snapshot };
  addEventListener("online", function () { now(); });
  addEventListener("pagehide", function () { now(); });
  document.addEventListener("visibilitychange", function () { if (document.hidden) now(); });
  setInterval(function () { if (!document.hidden) now(); }, 15000);   // floors are saved on this device by quest.js, so check regularly
  setTimeout(now, 2500);
})();
