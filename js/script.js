(() => {
const $ = id => document.getElementById(id) || document.createElement("div");
const REDUCE = matchMedia("(prefers-reduced-motion: reduce)").matches;
const KEY = "codelearn.v5", LOGKEY = "codelearn.log";
let S = { lessons: [], missions: [], quick: [], quiz: null, cur: 0, code: null, fb: [], plan: null, xp: 0, heroLevel: 1 };
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
/* class log: every learner's pre/post result on this device, kept even when progress is reset for the next learner */
let LOG = {};
try { LOG = JSON.parse(localStorage.getItem(LOGKEY)) || {}; } catch (e) {}
/* learners identify themselves with a short student code from the teacher (e.g. BT-017), not a name */
const cleanCode = s => String(s || "").trim().toUpperCase().replace(/\s+/g, "-").replace(/[^A-Z0-9_-]/g, "").replace(/^-+|-+$/g, "").slice(0, 20);
/* "Done. Next learner": clear this learner's data but keep any results still waiting to be sent */
function nextLearner() {
  if (!confirm("This clears your progress on this device.")) return;
  try { window.CodeLearnSync && window.CodeLearnSync.now(true); } catch (e) {}
  setTimeout(() => {
    const outbox = S.outbox || [];
    ["codelearn.tower", "codelearn.tower2", "codelearn.practical", "codelearn.practical.complete", "codelearn.synced"].forEach(k => { try { localStorage.removeItem(k); } catch (e) {} });
    S = { lessons: [], missions: [], quick: [], quiz: null, cur: 0, code: null, fb: [], plan: null, xp: 0, heroLevel: 1, lv2: 1, ev: 2, outbox }; save(); location.reload();
  }, 500);
}
const nkey = n => (n || "").trim().replace(/\s+/g, " ").toLowerCase();
function logSet(kind, rec) {
  if (!S.who) return; const k = nkey(S.who);
  LOG[k] = LOG[k] || { name: S.who.trim().replace(/\s+/g, " ") }; LOG[k][kind] = rec;
  try { localStorage.setItem(LOGKEY, JSON.stringify(LOG)); } catch (e) {}
}
/* send results to the teacher's Google Sheet (see apps-script/Code.gs). Leave empty to keep everything on the device only. */
const SHEET_URL = window.CL_SHEET_URL || "";
const sentNote = () => SHEET_URL ? '<p class="why">Your result is sent to your teacher automatically when you are online.</p>' : "";
const iloN = (set, ans, k) => set.filter((q, i) => q.ilo === k && ans[i] === q.a).length;
function send(type, data) {
  if (!SHEET_URL) return;
  S.outbox = S.outbox || [];
  S.outbox.push({ type, who: S.who || "", at: new Date().toISOString(), ...data });
  save(); flush();
}
function flush() {
  if (!SHEET_URL || !navigator.onLine || !S.outbox || !S.outbox.length) return;
  const batch = S.outbox.slice();
  fetch(SHEET_URL, {
    method: "POST",
    mode: "no-cors",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(batch),
    keepalive: true
  }).then(() => {
    // no-cors gives an opaque response, so a successful browser request cannot expose
    // the Apps Script response. Keep the normal behavior: remove the queued batch after
    // the request completes; the Apps Script itself validates and writes each record.
    S.outbox = S.outbox.filter(r => !batch.includes(r));
    save();
  }).catch(e => console.warn("CodeLearn: could not reach Google Sheets yet", e));
}
addEventListener("online", flush); flush();
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

const LESSONS = window.PARTS || [];
/* one-time progress migration: two new HTML parts were inserted at positions 5 and 6 */
if (!S.lv2) { S.lv2 = 1; const mv = i => i >= 4 ? i + 2 : i; S.lessons = (S.lessons || []).map(mv); S.cur = mv(S.cur || 0); save(); }
if (S.cur >= LESSONS.length) S.cur = 0;



const QUIZ = [
 {"q": "What does HTML mainly define?", "o": ["The structure and content of a page", "Only the page colors", "The operating system"], "a": 0, "ilo": 1, "why": "HTML gives structure and content."},
 {"q": "Which tag makes the largest heading?", "o": ["<p>", "<h1>", "<img>"], "a": 1, "ilo": 1, "why": "h1 is the top-level heading."},
 {"q": "Which element creates a link?", "o": ["<link>", "<url>", "<a>"], "a": 2, "ilo": 1, "why": "The a element with href makes a link."},
 {"q": "Which element holds one item in a list?", "o": ["<li>", "<list>", "<item>"], "a": 0, "ilo": 1, "why": "li means list item."},
 {"q": "Which CSS property changes text color?", "o": ["font-color", "color", "text-style"], "a": 1, "ilo": "c", "why": "color sets the text color."},
 {"q": "Which property adds space inside an element's border?", "o": ["margin", "spacing", "padding"], "a": 2, "ilo": "c", "why": "Padding is inside the border; margin is outside."},
 {"q": "Which rule lays out child elements with Flexbox?", "o": ["display: flex;", "position: flex;", "flex: on;"], "a": 0, "ilo": "c", "why": "display: flex turns on Flexbox."},
 {"q": "Which keyword declares a value that is not reassigned?", "o": ["fixed", "const", "static"], "a": 1, "ilo": "j", "why": "const cannot be reassigned."},
 {"q": "Which one runs code when a button is clicked?", "o": ["onload", "onchange", "onclick"], "a": 2, "ilo": "j", "why": "onclick handles clicks."},
 {"q": "Which statement runs code only when a condition is true?", "o": ["if", "for", "const"], "a": 0, "ilo": "j", "why": "if makes a decision."},
 {"q": "You must build a page for a task. What comes first?", "o": ["Type random code", "Plan the purpose and structure", "Add animations"], "a": 1, "ilo": 3, "why": "Planning first prevents rework."},
 {"q": "Why plan the structure before adding colors?", "o": ["Colors cannot be added later", "Pages then always load faster", "It keeps content organized and avoids rework"], "a": 2, "ilo": 3, "why": "A clear plan avoids rewriting."}
];
const AREAS = [[1,"HTML","ilo1"],["c","CSS","css"],["j","JavaScript","js"],[3,"Planning","ilo3"]];
const partsOf = (set, ans) => Object.fromEntries(AREAS.map(([k,,n]) => [n, iloN(set, ans, k)]));
const areaText = (set, p) => AREAS.map(([k,l,n]) => `${l} ${p[n]}/${set.filter(q => q.ilo === k).length}`).join(", ");
/* new 12-item test: old 5-item scores are not comparable */
if (S.ev !== 2) { S.ev = 2; delete S.pre; delete S.post1; S.quiz = null; save(); }


function toast(msg){const t=document.createElement("div");t.className="toast";t.textContent=msg;t.setAttribute("role","status");document.body.appendChild(t);setTimeout(()=>t.remove(),2700);}
function confetti(){if(REDUCE)return;const c=["#0a64d8","#34c759","#ff9f0a","#ff453a","#af52de"];
 for(let i=0;i<42;i++){const p=document.createElement("i");p.className="pc";p.style.background=c[i%5];document.body.appendChild(p);
  const x=innerWidth/2+(Math.random()-.5)*200,dx=(Math.random()-.5)*innerWidth*.7,dy=innerHeight*(.5+Math.random()*.5);
  p.animate([{transform:`translate(${x}px,${innerHeight*.35}px) rotate(0)`,opacity:1},{transform:`translate(${x+dx}px,${innerHeight*.35+dy}px) rotate(${Math.random()*720}deg)`,opacity:0}],{duration:1400+Math.random()*900,easing:"cubic-bezier(.2,.8,.4,1)"}).onfinish=()=>p.remove();}}

/* progress: all lessons + 3 missions + 1 quiz pass attempt */
function progress() {
  // Keep the header meter consistent with the learner dashboard: lessons,
  // core missions, assessment, all tower floors, and the practical challenge.
  let towerDone = 0;
  try {
    const towerState = JSON.parse(localStorage.getItem("codelearn.tower2") || "{}");
    towerDone = ["html", "css", "js"].reduce((sum, key) => sum + Math.max(0, Math.min(50, Number(towerState.tw?.[key]?.cl) || 0)), 0);
  } catch (e) {}
  const practicalDone = localStorage.getItem("codelearn.practical.complete") === "yes" ? 1 : 0;
  const n = S.lessons.length + S.missions.length + (S.quiz !== null ? 1 : 0) + towerDone + practicalDone;
  const TOT = LESSONS.length + 3 + 1 + 150 + 1, p = Math.round(n / TOT * 100);
  $("pText").textContent = p + "%"; $("pBar").style.width = p + "%";
  const setB=(k,n,tot)=>{document.querySelectorAll(`[data-step="${k}"]`).forEach(b=>{b.textContent=n>=tot?"Done":n?`${n} of ${tot} done`:"Not started";b.className="badge "+(n>=tot?"fin":n?"go":"");});};
  setB("lessons",S.lessons.length,LESSONS.length);setB("lab",S.missions.length,3);setB("quiz",S.quiz?1:0,1);
  const r = $("resume");
  if (n && n < TOT) { r.hidden = false; r.textContent = `Welcome back. You have finished ${n} of ${TOT} steps. Keep going!`; } else if (n === TOT) { r.hidden = false; r.textContent = "You have finished everything. Retake the assessment to improve your score."; } else r.hidden = true;
}

/* lessons: Part 1 to the Final Part, shown like a teaching board */
const partName = i => i === LESSONS.length - 1 ? "Final Part" : "Part " + (i + 1);
const shortT = t => t.replace(/^(CSS|JavaScript|Final Part): /, "");
const LOOPRE = /while\s*\(\s*(true|1)\s*\)|for\s*\(\s*;\s*;\s*\)/;
function renderTabs() {
  if (!document.getElementById("tabs")) return;
  $("tabs").innerHTML = LESSONS.map((l, i) => `<button class="tab" role="tab" data-i="${i}" data-g="${l.g}" aria-selected="${i === S.cur}"><span><small>${partName(i)}</small>${esc(shortT(l.t))}</span>${S.lessons.includes(i) ? '<span class="tick" role="img" aria-label="Completed"></span>' : ""}</button>`).join("");
}
function boardHTML(l, i) {
  const anat = l.anat ? `<div class="b-anat">${l.anat.map((a, k) => `<div class="b-chip c${k % 3}"><code>${esc(a[0])}</code><span>${esc(a[1])}</span></div>`).join("")}</div>` : "";
  const steps = l.steps.map((st, k) => `<div class="b-step"><div class="b-num">${k + 1}</div><div class="b-say"><p>${esc(st.say)}</p>${st.on ? `<p class="b-on">Used on: <code>${esc(st.on)}</code></p>` : ""}</div><div class="b-pair"><pre class="b-code">${esc(st.code)}</pre><div class="b-res"><span>What you see</span><iframe class="b-live" title="Result of step ${k + 1}" sandbox="${l.js ? "allow-scripts" : ""}" data-k="${k}"></iframe></div></div></div>`).join("");
  return `<div class="b-top"><span class="b-part">${partName(i)} of ${LESSONS.length}</span></div><p class="b-goal"><b>Your goal:</b> ${esc(l.goal)}</p>
<section class="board" aria-label="Teaching board"><div class="b-label">The big idea</div><p class="b-idea">${esc(l.idea)}</p>${anat}<div class="b-label">Watch it on the board</div>${steps}</section>${l.extra || ""}
<div class="b-notes"><div class="b-rem"><h4>Remember</h4><ul>${l.rem.map(r => `<li>${esc(r)}</li>`).join("")}</ul></div><div class="b-care"><h4>Careful!</h4><p>${esc(l.care)}</p></div></div>`;
}
let quickAttempts = 0;
function renderLesson() {
  quickAttempts = 0;
  if (!document.getElementById("tabs")) return;
  const l = LESSONS[S.cur]; if (!l) return;
  $("lTitle").innerHTML = `<span class="trk" data-g="${l.g}">${l.g === "Final" ? "Final" : l.g}</span> ${esc(shortT(l.t))}`;
  $("lBody").innerHTML = boardHTML(l, S.cur);
  $("lBody").querySelectorAll(".b-live").forEach(fr => { const st = l.steps[+fr.dataset.k]; fr.srcdoc = "<style>body{font:15px/1.5 system-ui,sans-serif;margin:10px;color:#222}</style>" + (st.page || st.code); });
  const done = S.lessons.includes(S.cur);
  const box = $("lTry"); box.innerHTML = `<p class="tryTask"><b>Your turn:</b> ${esc(l.tr[0])} <span class="tryNote">(practice only, not graded)</span></p><div class="tryBox"><textarea id="tryEd" spellcheck="false" aria-label="Practice editor"></textarea><iframe id="tryFrame" title="Practice preview" sandbox="${l.js ? "allow-scripts" : ""}"></iframe></div><button class="link" id="tryReset" type="button">Reset practice</button>`;
  { const ed = box.querySelector("#tryEd"), fr = box.querySelector("#tryFrame"); let tt;
    const go = () => { if (l.js && LOOPRE.test(ed.value)) return; fr.srcdoc = ed.value; };
    ed.value = l.tr[1]; go();
    ed.oninput = () => { clearTimeout(tt); tt = setTimeout(go, 350); };
    ed.onkeydown = e => { if (e.key === "Tab" && !e.shiftKey) { e.preventDefault(); ed.setRangeText("  ", ed.selectionStart, ed.selectionEnd, "end"); ed.dispatchEvent(new Event("input")); } };
    box.querySelector("#tryReset").onclick = () => { ed.value = l.tr[1]; go(); }; }
  $("lQuick").innerHTML = `<p>Quick check: ${esc(l.q[0])}</p><div class="opts">${l.q[1].map((o, i) => `<button class="opt" data-i="${i}">${esc(o)}</button>`).join("")}</div><p class="why" id="qWhy">${done ? "Part complete." : "Answer correctly to complete this part."}</p>`;
  $("lStatus").textContent = `${partName(S.cur)} of ${LESSONS.length}`;
  $("prev").disabled = S.cur === 0; $("next").disabled = false; $("next").textContent = S.cur === LESSONS.length - 1 ? "Start Code Quest" : "Next part";
  renderTabs();
  const c = $("lessonCard"); if (!REDUCE) { c.classList.remove("swap"); void c.offsetWidth; c.classList.add("swap"); }
}
$("tabs").addEventListener("click", e => { const t = e.target.closest(".tab"); if (t) { S.cur = +t.dataset.i; save(); renderLesson(); } });
$("prev").onclick = () => { S.cur = Math.max(0, S.cur - 1); save(); renderLesson(); scrollTo({ top: 0, behavior: REDUCE ? "auto" : "smooth" }); };
$("next").onclick = () => { if (S.cur >= LESSONS.length - 1) { location.href = "lab.html"; return; } S.cur++; save(); renderLesson(); scrollTo({ top: 0, behavior: REDUCE ? "auto" : "smooth" }); };
$("lQuick").addEventListener("click", e => {
  const b = e.target.closest(".opt"); if (!b) return;
  const lesson = LESSONS[S.cur];
  const ok = +b.dataset.i === lesson.q[2];
  b.classList.remove("right", "wrong"); b.classList.add(ok ? "right" : "wrong");
  quickAttempts++;
  $("qWhy").textContent = ok ? "Correct. Part complete. " + (lesson.rem?.[0] || "Keep practicing!") : quickAttempts < 2 ? "Not quite. Clue: " + (lesson.rem?.[0] || "Review the example above.") + " Try once more." : "The correct answer is: " + lesson.q[1][lesson.q[2]] + ". " + lesson.idea;
  if (ok && !S.lessons.includes(S.cur)) { S.lessons.push(S.cur); save(); renderTabs(); progress(); const all = S.lessons.length === LESSONS.length; toast(all ? "All parts done. On to Code Quest!" : "Part complete"); if (all) confetti(); }
});


/* quiz */
function renderQuiz(review) {
  if (!document.getElementById("quiz")) return;
  const nameBox = (!S.who && !review) ? `<p><label><b>Your student code</b> (use the same code as your pre-test)<br><input id="postWho" type="text" autocomplete="off" autocapitalize="characters" required maxlength="20" placeholder="e.g. BT-017" style="width:100%;max-width:22rem;padding:.5rem;margin-top:.3rem"></label></p>` : "";
  $("quiz").innerHTML = nameBox + QUIZ.map((q, i) => `<fieldset data-i="${i}"><legend>${i + 1}. ${esc(q.q)}</legend>${q.o.map((o, j) => `<label><input type="radio" name="q${i}" value="${j}" ${review && review.ans[i] === j ? "checked" : ""} ${review ? "disabled" : ""}> ${esc(o)}</label>`).join("")}<p class="why" id="why${i}"></p></fieldset>`).join("") + `<button class="btn primary" type="submit" id="sub">${review ? "Retake assessment" : "Submit answers"}</button>`;
  if (review) QUIZ.forEach((q, i) => { const f = document.querySelector(`fieldset[data-i="${i}"]`); const ok = review.ans[i] === q.a; f.classList.add(ok ? "right" : "wrong"); $("why" + i).textContent = (ok ? "Correct. " : `Correct answer: ${q.o[q.a]}. `) + q.why; });
}
$("quiz").addEventListener("submit", e => {
  e.preventDefault();
  if ($("sub").textContent === "Retake assessment") { renderQuiz(null); $("result").className = "result"; return; }
  const ans = QUIZ.map((q, i) => { const c = document.querySelector(`input[name="q${i}"]:checked`); return c ? +c.value : null; });
  let missing = false;
  ans.forEach((a, i) => { const f = document.querySelector(`fieldset[data-i="${i}"]`); f.classList.toggle("missing", a === null); if (a === null) missing = true; });
  if (missing) { const r = $("result"); r.className = "result show"; r.innerHTML = "Please answer every question. Unanswered ones are marked in red."; return; }
  if (!S.who) {
    const nm = cleanCode($("postWho").value);
    if (nm.length < 2) { const r = $("result"); r.className = "result show"; r.innerHTML = "Please type your student code (at least 2 characters, letters, numbers or -)."; return; }
    S.who = nm; const hit = LOG[nkey(nm)]; if (!S.pre && hit && hit.pre) S.pre = { score: hit.pre.score, ans: [], at: hit.pre.at, parts: hit.pre.parts }; if (S.pre && !S.pre.parts) delete S.pre;
  }
  const score = ans.filter((a, i) => a === QUIZ[i].a).length;
  const ilo = k => { const qs = QUIZ.map((q, i) => [q, i]).filter(([q]) => q.ilo === k); return `${qs.filter(([q, i]) => ans[i] === q.a).length}/${qs.length}`; };
  S.quiz = { score, ans, at: new Date().toISOString() };
  if (!S.post1) {
    S.post1 = { score, parts: partsOf(QUIZ, ans), at: S.quiz.at };
    logSet("post", { ...S.post1, missions: S.missions.length });
    send("posttest", { score, ...S.post1.parts, missions: S.missions.length });
  }
  save(); progress();
  renderQuiz(S.quiz); showResult(); renderCompare(); if(score>=9)confetti();
  $("result").focus();
});
function showResult() {
  const q = S.quiz, r = $("result"); if (!q) return;
  const mm = S.missions.length;
  const lvl = mm === 3 && q.score >= 9 ? "Mastered: all three missions done and 9/12 or higher." : (mm >= 2 || q.score >= 7) ? "Developing: review the lessons, then practice again." : "Beginning: ask your teacher for reteaching in a small group.";
  r.className = "result show";
  const o = S.post1 || { score: q.score, parts: partsOf(QUIZ, q.ans) };
  r.innerHTML = `<strong>${q.score}/12 (${Math.round(q.score / 12 * 100)}%)</strong><p><b>${lvl}</b></p><p>${areaText(QUIZ, partsOf(QUIZ, q.ans))}. Missions: ${mm}/3.</p><p class="why">Your official post-test is your first attempt: ${o.score}/12. Retakes are for practice only.</p>`;
  r.insertAdjacentHTML("beforeend", `<p><button class="btn" type="button" id="nextLearner2">Done. Next learner</button></p><p class="why">Sharing this device? Press this so the next person can start fresh. This clears your lessons and tower progress from this device. Check that you are online first.</p>${sentNote()}`);
  r.querySelector("#nextLearner2").onclick = nextLearner;
}

const PRE = [
 {"q": "Which statement about HTML is true?", "o": ["It describes the structure and content of a page", "It edits photos", "It only changes fonts"], "a": 0, "ilo": 1},
 {"q": "Which tag shows a picture?", "o": ["<p>", "<img>", "<h1>"], "a": 1, "ilo": 1},
 {"q": "Where does the visible content of a page go?", "o": ["Inside <head>", "Inside <title>", "Inside <body>"], "a": 2, "ilo": 1},
 {"q": "Which element makes a numbered list?", "o": ["<ol>", "<ul>", "<nl>"], "a": 0, "ilo": 1},
 {"q": "Which CSS property changes the area behind text?", "o": ["color", "background-color", "text-fill"], "a": 1, "ilo": "c"},
 {"q": "Which property adds space outside an element's border?", "o": ["padding", "gap-out", "margin"], "a": 2, "ilo": "c"},
 {"q": "With Flexbox, which property centers items along the main axis?", "o": ["justify-content", "text-position", "align-text"], "a": 0, "ilo": "c"},
 {"q": "Which keyword declares a variable that can change?", "o": ["const", "let", "fixed"], "a": 1, "ilo": "j"},
 {"q": "Which shows a message in the console?", "o": ["print.page()", "echo()", "console.log()"], "a": 2, "ilo": "j"},
 {"q": "Which repeats code several times?", "o": ["for", "if", "let"], "a": 0, "ilo": "j"},
 {"q": "Before coding a webpage, what should you do first?", "o": ["Decide what it needs and how it is organized", "Choose colors", "Upload it"], "a": 0, "ilo": 3},
 {"q": "Why decide a page's structure before adding extras?", "o": ["It always makes code shorter", "It keeps content organized and avoids rewriting", "The browser requires it"], "a": 1, "ilo": 3}
];
function renderPre() {
  const f = document.getElementById("preForm"); if (!f) return;
  if (S.pre) { f.innerHTML = `<p><b>Pre-test saved.</b> You answered ${S.pre.score} of 12 correctly. Please move on to the lessons. The pre-test can only be taken once so that your results stay fair.</p><div class="row"><a class="btn primary" href="lessons.html">Start the lessons</a><button class="btn" type="button" id="nextLearner">Done. Next learner</button></div><p class="why">Sharing this device? Press "Done. Next learner" so the next person can start. This clears your lessons and tower progress from this device. Check that you are online first.</p>${sentNote()}`; document.getElementById("nextLearner").onclick = nextLearner; return; }
  f.innerHTML = `<p><label><b>Your student code</b> (from your teacher, for example BT-017)<br><input id="preWho" type="text" autocomplete="off" autocapitalize="characters" required maxlength="20" placeholder="e.g. BT-017" style="width:100%;max-width:22rem;padding:.5rem;margin-top:.3rem"></label></p>` + PRE.map((q, i) => `<fieldset data-i="${i}"><legend>${i + 1}. ${esc(q.q)}</legend>${q.o.map((o, j) => `<label><input type="radio" name="p${i}" value="${j}"> ${esc(o)}</label>`).join("")}</fieldset>`).join("") + `<button class="btn primary" type="submit">Save pre-test</button><p class="why" id="preMsg" role="status"></p>`;
}
$("preForm").addEventListener("submit", e => {
  e.preventDefault(); if (S.pre) return;
  const ans = PRE.map((q, i) => { const c = document.querySelector(`input[name="p${i}"]:checked`); return c ? +c.value : null; });
  const who = cleanCode($("preWho").value); if (who.length < 2) { $("preMsg").textContent = "Please type your student code (at least 2 characters, letters, numbers or -)."; return; }
  let miss = false; ans.forEach((a, i) => { const fs = document.querySelector(`#preForm fieldset[data-i="${i}"]`); fs.classList.toggle("missing", a === null); if (a === null) miss = true; });
  if (miss) { $("preMsg").textContent = "Please answer every question. Unanswered ones are marked in red. Choose your best answer."; return; }
  S.pre = { score: ans.filter((a, i) => a === PRE[i].a).length, ans, parts: partsOf(PRE, ans), at: new Date().toISOString() }; S.who = who; save(); logSet("pre", { score: S.pre.score, parts: S.pre.parts, at: S.pre.at }); send("pretest", { score: S.pre.score, ...S.pre.parts }); renderPre(); toast("Pre-test saved");
});
function renderCompare() {
  ["compare", "compareT"].forEach(id => {
    const box = document.getElementById(id); if (!box) return;
    if (!S.pre) { box.className = "result show"; box.innerHTML = "No pre-test on this device yet. Take the <a href=\"pretest.html\">pre-test</a> first."; return; }
    const post = S.post1;
    if (!post) { box.className = "result show"; box.innerHTML = `Pre-test: ${S.pre.score}/12. Finish the assessment to see the comparison.`; return; }
    const d = post.score - S.pre.score;
    box.className = "result show";
    box.innerHTML = `<strong>Pre-test ${S.pre.score}/12 → Post-test ${post.score}/12 (${d >= 0 ? "+" : ""}${d})</strong><p>Before: ${areaText(PRE, S.pre.parts)}.</p><p>After: ${areaText(QUIZ, post.parts)}.</p>`;
  });
}

renderLesson(); renderPre(); renderCompare(); renderQuiz(S.quiz); showResult(); progress();

/* home page life */
document.querySelectorAll("[data-count]").forEach(el=>{const to=+el.dataset.count;if(REDUCE){el.textContent=to;return;}let t0;const f=t=>{t0=t0||t;const k=Math.min(1,(t-t0)/900);el.textContent=Math.round(to*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f);};requestAnimationFrame(f);});
const tc=document.getElementById("typeCode");
if(tc){const code=`<h1>Hello, learner!</h1>\n<p>I wrote this myself.</p>\n<button>Start learning</button>`;
 const prev=$("typePrev");const draw=txt=>{tc.textContent=txt;prev.innerHTML=txt.replace(/<(?!\/?(h1|p|button)\b)[^>]*$/,"");};
 if(REDUCE)draw(code);else{let i=0;const step=()=>{draw(code.slice(0,++i));if(i<code.length)setTimeout(step,i%7?45:140);else setTimeout(()=>{i=0;step();},4500);};setTimeout(step,500);}}
})();
