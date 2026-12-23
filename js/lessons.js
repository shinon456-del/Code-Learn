/* Lessons page: the part list, the teaching board, the practice editor and the quick check.
   Lesson content is in data/parts.js. Progress is saved in CL.state (lessons = finished part numbers, cur = open part). */
(() => {
  "use strict";
  const { esc, state, save, reduced, toast, confetti, INFINITE_LOOP } = CL;
  const parts = window.PARTS;
  const LAST = parts.length - 1;
  const LANG = { HTML: "html", CSS: "css", JavaScript: "js", Final: "final" };
  const FRAME_STYLE = "<style>body{font:15px/1.5 system-ui,sans-serif;margin:10px;color:#222}</style>";

  const partsList = document.getElementById("parts");
  const lessonBox = document.getElementById("lesson");

  CL.lessonTitle = (title) => title.replace(/^(CSS|JavaScript|Final Part): /, "").replace(/^./, (c) => c.toUpperCase());
  const partName = (i) => (i === LAST ? "Final Part" : `Part ${i + 1}`);

  /* ---------- Part list ---------- */
  function renderParts() {
    partsList.innerHTML = parts
      .map(
        (p, i) => `<li><button type="button" class="part" data-i="${i}" data-lang="${LANG[p.g]}"${i === state.cur ? ' aria-current="true"' : ""}>
          <span><small>${partName(i)}</small>${esc(CL.lessonTitle(p.t))}</span>${state.lessons.includes(i) ? '<span class="part__done" role="img" aria-label="Completed"></span>' : ""}</button></li>`
      )
      .join("");
    /* Keep the open part visible in the list (a side-scroller on phones, a scroll box on short screens). */
    const current = partsList.querySelector('[aria-current="true"]').parentNode;
    partsList.scrollLeft = current.offsetLeft - partsList.offsetLeft - 8;
    if (current.offsetTop - partsList.offsetTop + current.offsetHeight > partsList.scrollTop + partsList.clientHeight || current.offsetTop - partsList.offsetTop < partsList.scrollTop)
      partsList.scrollTop = current.offsetTop - partsList.offsetTop - partsList.clientHeight / 2;
  }

  /* ---------- One lesson ---------- */
  function boardHTML(lesson) {
    const anatomy = lesson.anat
      ? `<div class="anatomy">${lesson.anat.map(([code, text]) => `<div><code>${esc(code)}</code><span>${esc(text)}</span></div>`).join("")}</div>`
      : "";
    const steps = lesson.steps
      .map(
        (step, k) => `<div class="step">
          <div class="step__num">${k + 1}</div>
          <div class="step__say"><p>${esc(step.say)}</p>${step.on ? `<p class="step__on">Used on: <code>${esc(step.on)}</code></p>` : ""}</div>
          <div class="step__pair"><pre>${esc(step.code)}</pre>
            <div class="preview"><span>What you see</span><iframe title="Result of step ${k + 1}" sandbox="${lesson.js ? "allow-scripts" : ""}" data-step="${k}"></iframe></div></div>
        </div>`
      )
      .join("");
    return `<section class="board" aria-label="Teaching board">
      <h3>The big idea</h3><p class="board__idea">${esc(lesson.idea)}</p>${anatomy}
      <h3>Watch it on the board</h3>${steps}</section>`;
  }

  function lessonHTML(lesson, i) {
    const lang = LANG[lesson.g];
    const done = state.lessons.includes(i);
    return `<div class="window__bar"><span>${partName(i)} of ${parts.length}</span><span>${lang === "final" ? "All three" : esc(lesson.g)}</span></div>
    <div class="window__body">
      <div class="lesson__head">
        <div class="lesson__title"><span class="chip" data-lang="${lang}">${lang === "final" ? "Final" : esc(lesson.g)}</span><h2 id="lessonTitle" tabindex="-1">${esc(CL.lessonTitle(lesson.t))}</h2></div>
        <button type="button" class="btn btn--small" id="watch">Watch the animated lesson</button>
      </div>
      <div class="goal"><p><b>Your goal:</b> ${esc(lesson.goal)}</p></div>
      ${boardHTML(lesson)}
      ${lesson.extra || ""}
      <div class="notes">
        <div class="note note--remember"><h4>Remember</h4><ul>${lesson.rem.map((r) => `<li>${esc(r)}</li>`).join("")}</ul></div>
        <div class="note note--careful"><h4>Careful!</h4><p>${esc(lesson.care)}</p></div>
      </div>
      <div class="tryit">
        <h3>Your turn</h3>
        <p class="tryit__task">${esc(lesson.tr[0])} <span class="muted">(Practice only, not graded.)</span></p>
        <div class="workbench">
          <textarea id="tryCode" aria-label="Practice editor"></textarea>
          <div class="preview"><span>Result</span><iframe id="tryResult" title="Practice result" sandbox="${lesson.js ? "allow-scripts" : ""}"></iframe></div>
        </div>
        <button type="button" class="link-button" id="tryReset">Reset practice</button>
      </div>
      <div class="quick">
        <h3>Quick check</h3>
        <p>${esc(lesson.q[0])}</p>
        <div class="options">${lesson.q[1].map((o, k) => `<button type="button" class="option" data-i="${k}">${esc(o)}</button>`).join("")}</div>
        <p class="quick__why" id="quickWhy" role="status">${done ? "Part complete." : "Answer correctly to complete this part."}</p>
      </div>
      <div class="lesson__nav">
        <button type="button" class="btn" id="prev"${i === 0 ? " disabled" : ""}>Back</button>
        ${new Set(state.lessons).size === parts.length ? '<a class="btn" href="certificate.html">Get certificate</a>' : ""}
        <button type="button" class="btn btn--primary" id="next">${i === LAST ? "Start Code Quest" : "Next part"}</button>
      </div>
    </div>`;
  }

  let wrongAnswers = 0;

  function renderLesson({ focus = false } = {}) {
    const lesson = parts[state.cur];
    wrongAnswers = 0;
    lessonBox.innerHTML = lessonHTML(lesson, state.cur);
    lessonBox.dataset.lesson = state.cur;
    lessonBox.querySelectorAll("iframe[data-step]").forEach((frame) => {
      const step = lesson.steps[Number(frame.dataset.step)];
      frame.srcdoc = FRAME_STYLE + (step.page || step.code);
    });
    setupPractice(lesson);
    renderParts();
    if (focus) {
      lessonBox.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" });
      document.getElementById("lessonTitle").focus({ preventScroll: true });
    }
  }

  function setupPractice(lesson) {
    const code = document.getElementById("tryCode");
    const frame = document.getElementById("tryResult");
    const editor = CL.editor(code);
    let timer;
    const draw = () => {
      if (lesson.js && INFINITE_LOOP.test(code.value)) return; // a loop that never ends would freeze the preview
      frame.srcdoc = code.value;
    };
    editor.set(lesson.tr[1]);
    draw();
    code.addEventListener("input", () => {
      clearTimeout(timer);
      timer = setTimeout(draw, 350);
    });
    document.getElementById("tryReset").addEventListener("click", () => {
      editor.set(lesson.tr[1]);
      draw();
    });
  }

  /* ---------- Quick check ---------- */
  function answer(button) {
    const lesson = parts[state.cur];
    const right = Number(button.dataset.i) === lesson.q[2];
    const why = document.getElementById("quickWhy");
    const clue = lesson.rem && lesson.rem[0];
    button.classList.remove("is-right", "is-wrong");
    button.classList.add(right ? "is-right" : "is-wrong");
    if (right) why.textContent = "Correct. Part complete. " + (clue || "Keep practicing!");
    else if (++wrongAnswers < 2) why.textContent = "Not quite. Clue: " + (clue || "Review the example above.") + " Try once more.";
    else why.textContent = "The correct answer is: " + lesson.q[1][lesson.q[2]] + ". " + lesson.idea;

    if (right && !state.lessons.includes(state.cur)) {
      state.lessons.push(state.cur);
      save();
      renderParts();
      const all = new Set(state.lessons).size === parts.length;
      toast(all ? "All parts done. On to Code Quest!" : "Part complete");
      if (all) confetti();
      if (all) setTimeout(() => (location.href = "certificate.html"), 2600);
    }
  }

  /* ---------- Opening a part ---------- */
  function open(index, options) {
    state.cur = Math.max(0, Math.min(LAST, index));
    save();
    history.replaceState(null, "", "#part-" + (state.cur + 1));
    renderLesson(options);
  }

  /* #html, #css, #js and #final open the first part of that track; #part-3 opens Part 3. */
  function indexFromHash() {
    const hash = location.hash.slice(1);
    const part = /^part-(\d+)$/.exec(hash);
    if (part) return Number(part[1]) - 1;
    const track = parts.findIndex((p) => LANG[p.g] === hash);
    return track >= 0 ? track : null;
  }

  partsList.addEventListener("click", (e) => {
    const button = e.target.closest(".part");
    if (button) open(Number(button.dataset.i), { focus: true });
  });
  lessonBox.addEventListener("click", (e) => {
    const target = e.target.closest("button");
    if (!target) return;
    if (target.classList.contains("option")) answer(target);
    else if (target.id === "prev") open(state.cur - 1, { focus: true });
    else if (target.id === "next") {
      if (state.cur === LAST) location.href = "lab.html";
      else open(state.cur + 1, { focus: true });
    } else if (target.id === "watch") CL.episode.open(state.cur);
  });
  addEventListener("hashchange", () => {
    const i = indexFromHash();
    if (i !== null && i !== state.cur) open(i);
  });

  const fromHash = indexFromHash();
  if (fromHash !== null) state.cur = Math.max(0, Math.min(LAST, fromHash));
  renderLesson();
})();
