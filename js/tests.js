/* Tests: the pre-test, the assessment, the pre/post comparison and the practical webpage.
   Loaded on pretest.html, assessment.html and teacher.html. Questions are in data/tests.js. */
(() => {
  "use strict";
  const { esc, state, save, log, cleanCode, CODE_HELP, toast, confetti, sheet, store, KEY, nextLearner } = CL;
  const $ = (id) => document.getElementById(id);
  const PRE = window.PRETEST;
  const POST = window.ASSESSMENT;

  /* ---------- Scoring ---------- */
  /* [value of "ilo" in the data, label shown to learners, key sent to the sheet] */
  const AREAS = [
    [1, "HTML", "ilo1"],
    ["c", "CSS", "css"],
    ["j", "JavaScript", "js"],
    [3, "Planning", "ilo3"],
  ];
  const countRight = (set, answers, area) => set.filter((q, i) => q.ilo === area && answers[i] === q.a).length;
  const scoreAreas = (set, answers) => Object.fromEntries(AREAS.map(([area, , key]) => [key, countRight(set, answers, area)]));
  const areaText = (set, parts) =>
    AREAS.map(([area, label, key]) => `${label} ${parts[key]}/${set.filter((q) => q.ilo === area).length}`).join(", ");
  const sentNote = () => (sheet.enabled ? '<p class="muted">Your result is sent to your teacher automatically when you are online.</p>' : "");

  /* ---------- Shared markup ---------- */
  const codeField = (id, hint = "from your teacher, for example BT-017") =>
    `<label class="field code-field">Your student code <span class="muted">(${hint})</span>
      <input id="${id}" type="text" autocomplete="off" autocapitalize="characters" required maxlength="20" placeholder="BT-017"></label>`;

  function questionsHTML(set, prefix, review) {
    return set
      .map((q, i) => {
        const right = review && review.ans[i] === q.a;
        const mark = review ? (right ? " is-right" : " is-wrong") : "";
        const options = q.o
          .map(
            (o, j) =>
              `<label class="choice"><input type="radio" name="${prefix}${i}" value="${j}"${review && review.ans[i] === j ? " checked" : ""}${review ? " disabled" : ""}> <span>${esc(o)}</span></label>`
          )
          .join("");
        const why = review ? `<p class="question__why">${right ? "Correct. " : `Correct answer: ${esc(q.o[q.a])}. `}${esc(q.why)}</p>` : "";
        return `<fieldset class="question${mark}" data-i="${i}"><legend>${i + 1}. ${esc(q.q)}</legend>${options}${why}</fieldset>`;
      })
      .join("");
  }

  /* Returns the chosen option of each question (null when unanswered) and marks the unanswered ones. */
  function readAnswers(form, set, prefix) {
    const answers = set.map((q, i) => {
      const chosen = form.querySelector(`input[name="${prefix}${i}"]:checked`);
      return chosen ? Number(chosen.value) : null;
    });
    answers.forEach((a, i) => form.querySelector(`.question[data-i="${i}"]`).classList.toggle("is-missing", a === null));
    return { answers, missing: answers.includes(null) };
  }

  const show = (box, html) => {
    box.innerHTML = html;
    box.hidden = false;
  };

  /* ---------- Pre-test ---------- */
  function initPretest() {
    const form = $("preForm");
    const body = $("preBody");

    function render() {
      if (state.pre) {
        body.innerHTML = `<p><b>Pre-test saved.</b> You answered ${state.pre.score} of ${PRE.length} correctly. Please move on to the lessons. The pre-test can only be taken once so that your results stay fair.</p>
          <div class="actions"><a class="btn btn--primary" href="lessons.html">Start the lessons</a><button class="btn" type="button" id="nextLearner">Done. Next learner</button></div>
          <p class="muted">Sharing this device? Press "Done. Next learner" so the next person can start. This clears your lessons and tower progress from this device. Check that you are online first.</p>${sentNote()}`;
        $("nextLearner").onclick = nextLearner;
        return;
      }
      body.innerHTML = `${codeField("preWho")}${questionsHTML(PRE, "p")}<button class="btn btn--primary" type="submit">Save pre-test</button><p class="feedback" id="preMsg" role="status"></p>`;
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (state.pre) return;
      const who = cleanCode($("preWho").value);
      if (who.length < 2) return ($("preMsg").textContent = CODE_HELP);
      const { answers, missing } = readAnswers(form, PRE, "p");
      if (missing) return ($("preMsg").textContent = "Please answer every question. Unanswered ones are marked in red. If you are not sure, choose the answer that looks best.");
      const parts = scoreAreas(PRE, answers);
      const score = answers.filter((a, i) => a === PRE[i].a).length;
      state.who = who;
      state.pre = { score, ans: answers, parts, at: new Date().toISOString() };
      save();
      log.record("pre", { score, parts, at: state.pre.at });
      sheet.send("pretest", { score, ...parts });
      render();
      toast("Pre-test saved");
    });
    render();
  }

  /* ---------- Assessment ---------- */
  function initAssessment() {
    const form = $("quiz");
    const body = $("quizBody");
    const result = $("result");

    function render(review) {
      const needsCode = !state.who && !review;
      body.innerHTML = `${needsCode ? codeField("postWho", "use the same code as your pre-test") : ""}${questionsHTML(POST, "q", review)}<button class="btn btn--primary" type="submit" id="submitQuiz">${review ? "Retake assessment" : "Submit answers"}</button>`;
    }

    /* Missed questions grouped by topic, with a link back to the lessons. */
    function reviewHTML(ans) {
      const topics = [[1, "html", "HTML"], ["c", "css", "CSS"], ["j", "js", "JavaScript"], [3, "html", "Planning a page"]];
      const items = topics
        .map(([ilo, hash, name]) => {
          const missed = POST.filter((q, i) => q.ilo === ilo && ans[i] !== q.a);
          if (!missed.length) return "";
          return `<li><a href="lessons.html#${hash}">Review ${name}</a>: ${missed.map((q) => esc(q.q)).join(" · ")}</li>`;
        })
        .join("");
      return items ? `<p><b>Review your mistakes</b></p><ul>${items}</ul>` : "";
    }

    function showResult() {
      const quiz = state.quiz;
      if (!quiz) return;
      const missions = state.missions.length;
      const level =
        missions === 3 && quiz.score >= 9
          ? "Mastered: all three missions done and 9/12 or higher."
          : missions >= 2 || quiz.score >= 7
            ? "Developing: review the lessons, then practice again."
            : "Beginning: ask your teacher for reteaching in a small group.";
      const official = state.post1 || { score: quiz.score };
      show(
        result,
        `<strong>${quiz.score}/12 (${Math.round((quiz.score / 12) * 100)}%)</strong>
        <p><b>${level}</b></p>
        <p>${areaText(POST, scoreAreas(POST, quiz.ans))}. Missions: ${missions}/3.</p>
        ${reviewHTML(quiz.ans)}
        <p class="muted">Your official post-test is your first attempt: ${official.score}/12. Retakes are for practice only.</p>
        <p><button class="btn" type="button" id="nextLearner">Done. Next learner</button></p>
        <p class="muted">Sharing this device? Press this so the next person can start fresh. This clears your lessons and tower progress from this device. Check that you are online first.</p>${sentNote()}`
      );
      $("nextLearner").onclick = nextLearner;
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if ($("submitQuiz").textContent === "Retake assessment") {
        render(null);
        result.hidden = true;
        return;
      }
      const { answers, missing } = readAnswers(form, POST, "q");
      if (missing) return show(result, "Please answer every question. Unanswered ones are marked in red.");
      if (!state.who) {
        const who = cleanCode($("postWho").value);
        if (who.length < 2) return show(result, CODE_HELP);
        state.who = who;
        /* A learner on a reset device: bring the pre-test score back from the class log. */
        const earlier = log.find(who);
        if (!state.pre && earlier && earlier.pre) state.pre = { score: earlier.pre.score, ans: [], at: earlier.pre.at, parts: earlier.pre.parts };
      }
      const score = answers.filter((a, i) => a === POST[i].a).length;
      state.quiz = { score, ans: answers, at: new Date().toISOString() };
      if (!state.post1) {
        const parts = scoreAreas(POST, answers);
        state.post1 = { score, parts, at: state.quiz.at };
        log.record("post", { ...state.post1, missions: state.missions.length });
        sheet.send("posttest", { score, ...parts, missions: state.missions.length });
      }
      save();
      render(state.quiz);
      showResult();
      renderCompare();
      if (score >= 9) confetti();
      result.focus();
    });

    render(state.quiz);
    showResult();
  }

  /* ---------- Pre-test vs assessment (assessment page and teacher page) ---------- */
  function renderCompare() {
    ["compare", "compareT"].forEach((id) => {
      const box = $(id);
      if (!box) return;
      if (!state.pre) return show(box, 'No pre-test on this device yet. Take the <a href="pretest.html">pre-test</a> first.');
      if (!state.post1) return show(box, `Pre-test: ${state.pre.score}/12. Finish the assessment to see the comparison.`);
      const change = state.post1.score - state.pre.score;
      show(
        box,
        `<strong>Pre-test ${state.pre.score}/12 → Post-test ${state.post1.score}/12 (${change >= 0 ? "+" : ""}${change})</strong>
        <p>Before: ${areaText(PRE, state.pre.parts)}.</p><p>After: ${areaText(POST, state.post1.parts)}.</p>`
      );
    });
  }

  /* ---------- Practical webpage (assessment page) ---------- */
  const STARTER = `<!DOCTYPE html>
<html>
<head><title>My Profile</title></head>
<body>
  <h1>About Me</h1>
  <p>Hello! I am learning web development.</p>
  <ul>
    <li>Learning HTML</li>
    <li>Creative projects</li>
    <li>Technology</li>
  </ul>
  <a href="https://example.com">Visit a website</a>
</body>
</html>`;

  function initPractical() {
    const code = $("practicalCode");
    const frame = $("practicalResult");
    const feedback = $("practicalFeedback");
    const editor = CL.editor(code);
    const draw = () => {
      frame.srcdoc = code.value;
      store.setText(KEY.practical, code.value);
    };
    editor.set(store.getText(KEY.practical) || STARTER);
    draw();
    code.addEventListener("input", draw);

    $("practicalReset").addEventListener("click", () => {
      editor.set(STARTER);
      draw();
      feedback.className = "feedback";
      feedback.textContent = "Starter code restored.";
    });

    $("practicalCheck").addEventListener("click", () => {
      const doc = new DOMParser().parseFromString(code.value, "text/html");
      const checks = [
        ["An introduction paragraph that you wrote yourself", !!doc.querySelector("p") && !/Hello! I am learning web development/i.test(doc.body.textContent)],
        ["A page title", !!doc.title.trim()],
        ["A main heading", !!doc.querySelector("h1")],
        ["A list with at least 3 items", doc.querySelectorAll("li").length >= 3],
        ["A link", !!doc.querySelector("a[href]")],
      ];
      const missing = checks.filter(([, ok]) => !ok).map(([label]) => label);
      feedback.className = "feedback " + (missing.length ? "is-no" : "is-ok");
      feedback.textContent = missing.length
        ? "Not yet complete. Add: " + missing.join("; ") + "."
        : "All requirements are present. Read your page once more and make the content your own.";
      if (missing.length) store.remove(KEY.practicalDone);
      else store.setText(KEY.practicalDone, "yes");
      CL.changed();
    });
  }

  if ($("preForm")) initPretest();
  if ($("quiz")) {
    initAssessment();
    initPractical();
  }
  renderCompare();
  CL.tests = { areaText, renderCompare, AREAS };
})();
