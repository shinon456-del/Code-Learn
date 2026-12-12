/* Animated lesson episodes: a hero "teaches" any lesson from its own data (idea, steps, reminders, common mistake). */
(function () {
  "use strict";
  var P = window.PARTS || [], $ = function (s, r) { return (r || document).querySelector(s); };
  var BG = { HTML: "html", CSS: "css", JavaScript: "js", Final: "js" };
  var css = document.createElement("style");
  css.textContent = ".ep{position:fixed;inset:0;z-index:90;background:rgba(10,14,30,.85);display:flex;align-items:center;justify-content:center;padding:.6rem}.ep[hidden]{display:none}" +
    ".ep-box{box-sizing:border-box;width:min(960px,calc(100vw - 1.2rem));max-width:100%;max-height:calc(100dvh - 1.2rem);overflow:auto;background:#fff;color:#1b2340;border:3px solid #1b2340;padding:.6rem}" +
    ".ep-stage{position:relative;height:210px;background:#6aa center/cover;image-rendering:pixelated;border:3px solid #1b2340;overflow:hidden}" +
    ".ep-hero{position:absolute;left:3%;bottom:0;width:62px;height:79px;scale:2.5;transform-origin:0 100%;background-image:url(assets/wizard-single.png);background-repeat:no-repeat;background-position:left top;background-size:62px 79px;image-rendering:pixelated}.ep-hero.talk{animation:epTalk .85s ease-in-out infinite}.ep-hero.talk + .ep-emo{animation:epp .4s}@keyframes epTalk{0%,100%{translate:0 0}30%{translate:0 -1px}65%{translate:0 0}}.ep-emo{position:absolute;left:22%;top:14px;width:48px;height:48px;image-rendering:pixelated;animation:epp .4s}@keyframes epp{from{scale:0}to{scale:1}}" +
    "@keyframes epj{50%{translate:0 -26px}}.ep-hero.jump{animation:epj .5s 2}" +
    ".ep-say{position:absolute;left:34%;right:3%;top:10px;background:#fff;border:3px solid #1b2340;padding:.5rem .7rem;font-weight:700;min-height:3.2rem}" +
    ".ep-title{position:absolute;right:8px;bottom:6px;background:#1b2340;color:#fff;padding:.1rem .5rem;font-size:.8rem}" +
    ".ep-work{display:grid;grid-template-columns:1fr 1fr;gap:.5rem;margin-top:.5rem}.ep-code{margin:0;background:#0c1020;color:#e6edf7;min-height:130px;padding:.6rem;white-space:pre-wrap;font:14px/1.5 ui-monospace,monospace;border:3px solid #1b2340}" +
    ".ep-prev{width:100%;height:100%;min-height:130px;background:#fff;border:3px solid #1b2340}.ep-ctl{display:flex;flex-wrap:wrap;gap:.4rem;margin-top:.5rem;align-items:center}.ep-bar{flex:1;height:8px;background:#cfd6e6;min-width:80px}.ep-bar i{display:block;height:100%;width:0;background:#e8713c}" +
    ".ep-box *{box-sizing:border-box}.ep-stage{width:100%;min-width:0}.ep-work{min-width:0}.ep-code,.ep-prev{min-width:0;max-width:100%}" +
    "@media(max-width:640px){.ep{padding:.35rem}.ep-box{width:calc(100vw - .7rem);max-height:calc(100dvh - .7rem);padding:.45rem}.ep-stage{height:190px}.ep-work{grid-template-columns:1fr}.ep-say{left:36%;right:2%;top:8px;padding:.4rem;font-size:.9rem}.ep-hero{scale:1.7}.ep-emo{left:24%;width:36px;height:36px}.ep-ctl{gap:.35rem}.ep-ctl button{padding:.45rem .55rem}}@media(prefers-reduced-motion:reduce){.ep-hero.talk{animation:none}}";
  document.head.appendChild(css);
  var m = document.createElement("div"); m.className = "ep"; m.hidden = true; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true"); m.setAttribute("aria-label", "Animated lesson");
  m.innerHTML = '<div class="ep-box"><div class="ep-stage" id="epS"><span class="ep-title" id="epT"></span><div class="ep-hero" id="epH" role="img" aria-label="Old wizard teacher"></div><img class="ep-emo" id="epE" alt="" hidden><div class="ep-say" id="epSay" aria-live="polite"></div></div>' +
    '<div class="ep-work"><pre class="ep-code" id="epC" aria-label="Code being typed"></pre><iframe class="ep-prev" id="epP" title="Result" sandbox="allow-scripts"></iframe></div>' +
    '<div class="ep-ctl"><button class="btn primary" id="epPause" type="button">Pause</button><button class="btn" id="epRe" type="button">Replay</button><label><input type="checkbox" id="epVoice"> Voice</label><div class="ep-bar"><i id="epB"></i></div><button class="btn" id="epX" type="button">Close</button></div></div>';
  document.body.appendChild(m);
  var run = 0, paused = false, last = null, line = 0, cur = null, voiceUtterance = null;
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };
  var sleep = function (ms, id) { return new Promise(function (r) { var t = 0, i = setInterval(function () { if (id !== run) { clearInterval(i); r(); } else if (!paused && (t += 50) >= ms) { clearInterval(i); r(); } }, 50); }); };
  var reduce = function () { return matchMedia("(prefers-reduced-motion:reduce)").matches; };
  function emo(n) { var e = $("#epE"); if (!n) { e.hidden = true; return; } e.hidden = false; e.src = "assets/emo/" + n + ".svg"; e.style.animation = "none"; void e.offsetWidth; e.style.animation = ""; }
  /* Old wizard voice: a deep, slow male English voice if the device has one (the browser decides which voices exist) */
  var PREF = /daniel|google uk english male|microsoft (george|ryan|david|mark)|alex|fred|arthur|oliver|male/i;
  function wizardVoice(t) {
    var u = new SpeechSynthesisUtterance(t), v = speechSynthesis.getVoices().filter(function (x) { return /^en/i.test(x.lang); });
    var pick = v.filter(function (x) { return PREF.test(x.name); })[0] || v.filter(function (x) { return /-GB|-AU|-IE/i.test(x.lang); })[0] || v[0];
    if (pick) { u.voice = pick; u.lang = pick.lang; } else u.lang = "en-GB";
    u.pitch = 0.45; u.rate = 0.8; return u;
  }
  if (window.speechSynthesis) speechSynthesis.getVoices();
  /* Plays assets/audio/lessonNN-lineMM.mp3; if unavailable, uses the browser voice when enabled. */
  function speak(t, id, n) {
    return new Promise(function (res) {
      var done = false, a = new Audio("assets/audio/lesson" + pad(m._i + 1) + "-line" + pad(n) + ".mp3"); cur = a;
      var guard = setInterval(function () { if (id !== run) { a.pause(); clearInterval(guard); if (!done) { done = true; res(); } } }, 100);
      function fin(ms) { clearInterval(guard); sleep(ms, id).then(res); }
      function fb() { if (done) return; done = true; if (window.speechSynthesis) { speechSynthesis.cancel(); voiceUtterance = wizardVoice(t); voiceUtterance.onend = function () { voiceUtterance = null; }; voiceUtterance.onerror = function () { voiceUtterance = null; }; if (paused) speechSynthesis.pause(); speechSynthesis.speak(voiceUtterance); } fin(Math.max(2200, t.length * 55)); }
      a.onerror = fb; a.onended = function () { if (!done) { done = true; fin(400); } };
      var p = a.play(); if (p && p.catch) p.catch(fb);
    });
  }
  function say(t, id, em) {
    emo(em); var n = ++line; $("#epSay").textContent = t; $("#epH").classList.add("talk");
    var p = $("#epVoice").checked ? speak(t, id, n) : sleep(Math.max(2200, t.length * 42), id);
    return p.then(function () { $("#epH").classList.remove("talk"); });
  }
  async function type(code, id) { var c = $("#epC"); c.textContent = ""; if (reduce()) { c.textContent = code; return; } for (var i = 1; i <= code.length && id === run; i++) { c.textContent = code.slice(0, i); await sleep(code[i - 1] === "\n" ? 120 : 35, id); } }
  async function play(i) {
    var l = P[i], id = ++run; paused = false; line = 0; if (cur) cur.pause(); voiceUtterance = null; if (window.speechSynthesis) speechSynthesis.cancel(); $("#epPause").textContent = "Pause";
    var H = $("#epH"); H.classList.remove("jump");
    $("#epS").style.backgroundImage = "url(assets/bg/" + (BG[l.g] || "html") + "-" + (i % 3) + ".webp)";
    $("#epT").textContent = (i === P.length - 1 ? "Final Part" : "Part " + (i + 1)) + ": " + l.t; $("#epC").textContent = ""; $("#epP").srcdoc = "";
    var total = 4 + l.steps.length + l.rem.length, n = 0, bar = function () { $("#epB").style.width = Math.round(++n / total * 100) + "%"; };
    await say("Greetings, young coder! Today's goal: " + l.goal, id, "star"); bar();
    if (id !== run) return; await say(l.idea, id, "bulb"); bar();
    for (var k = 0; k < l.steps.length && id === run; k++) {
      var s = l.steps[k]; await say("Step " + (k + 1) + ". " + s.say, id); if (id !== run) return;
      await type(s.code, id); if (id !== run) return;
      $("#epP").srcdoc = "<style>body{font:15px/1.5 system-ui,sans-serif;margin:10px;color:#222}</style>" + (s.page || s.code); bar(); await sleep(1800, id);
    }
    for (var r = 0; r < l.rem.length && id === run; r++) { await say("Remember: " + l.rem[r], id, "check"); bar(); }
    if (id !== run) return; await say("Watch out! " + l.care, id, "bang"); bar();
    if (id !== run) return; H.classList.add("jump"); await say("Your turn! " + l.tr[0], id, "star"); $("#epB").style.width = "100%"; emo(null);
  }
  function open(i) { last = document.activeElement; m.hidden = false; $("#epX").focus(); play(i); }
  function close() { run++; if (cur) cur.pause(); m.hidden = true; if (window.speechSynthesis) speechSynthesis.cancel(); voiceUtterance = null; if (last) last.focus(); }
  $("#epX").onclick = close; $("#epPause").onclick = function () { paused = !paused; this.textContent = paused ? "Resume" : "Pause"; if (cur && !cur.ended) { if (paused) cur.pause(); else cur.play().catch(function () {}); } if (window.speechSynthesis) { if (paused) speechSynthesis.pause(); else speechSynthesis.resume(); } };
  try { $("#epVoice").checked = localStorage.getItem("codelearn.voice") === "1"; } catch (e) {}
  $("#epVoice").onchange = function () { try { localStorage.setItem("codelearn.voice", this.checked ? "1" : "0"); } catch (e) {} };
  $("#epRe").onclick = function () { play(m._i); };
  addEventListener("keydown", function (e) { if (e.key === "Escape" && !m.hidden) close(); });
  function idx() { var t = document.querySelectorAll("#tabs [aria-selected='true']")[0], all = document.querySelectorAll("#tabs [role='tab']"); return Array.prototype.indexOf.call(all, t); }
  function addBtn() {
    var body = $("#lBody"); if (!body || $(".ep-open", body)) return;
    var b = document.createElement("button"); b.type = "button"; b.className = "btn primary ep-open"; b.textContent = "▶ Watch this lesson (animated)";
    b.onclick = function () { var i = Math.max(0, idx()); m._i = i; open(i); }; body.insertBefore(b, body.firstChild);
  }
  new MutationObserver(addBtn).observe($("#lessonCard") || document.body, { childList: true, subtree: true }); addBtn();
})();
