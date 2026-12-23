/* Home page: the next-step button, the status of each step on the route, and the live demo. */
(() => {
  "use strict";
  const { state, progress, nextStep } = CL;
  const $ = (id) => document.getElementById(id);

  /* ---------- Next step ---------- */
  const p = progress();
  const next = nextStep();
  $("heroNext").href = next.href;
  $("heroNext").textContent = next.label;
  $("heroSecond").hidden = next.href.startsWith("lab.html");
  if (p.steps > 0) {
    $("resume").hidden = false;
    $("resume").textContent = p.complete
      ? "You finished everything. Retake the assessment to improve your score."
      : `Welcome back. ${next.note}`;
  }

  /* ---------- Route status ---------- */
  const status = (step, done, total, doneText) => {
    const el = document.querySelector(`[data-step="${step}"]`);
    if (done >= total) [el.textContent, el.dataset.state] = [doneText || "Done", "done"];
    else if (done > 0) [el.textContent, el.dataset.state] = [`${done} of ${total} done`, "going"];
    else el.textContent = "Not started";
  };
  status("pretest", state.pre ? 1 : 0, 1);
  status("lessons", p.done.lessons, p.total.lessons);
  status("quest", p.done.floors, p.total.floors);
  status("assessment", p.done.quiz + p.done.practical, 2);
  $("routePercent").textContent = `${p.percent}% of all steps`;

  /* ---------- Live demo: edit the code, the result follows ---------- */
  const code = $("demoCode");
  const frame = $("demoResult");
  CL.editor(code, { tools: false });
  const STYLE =
    "<style>body{font:16px/1.5 system-ui,sans-serif;margin:12px;color:#1b2142}h1{font-size:1.5rem;margin:0 0 .3rem}button{padding:.4rem .9rem;font:inherit;font-weight:700}</style>";
  let timer;
  const draw = () => (frame.srcdoc = STYLE + code.value);
  code.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(draw, 250);
  });
  draw();
})();
