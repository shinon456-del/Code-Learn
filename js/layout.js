/* CodeLearn page frame. Loaded first inside <body> on every page.
   Writes the header and footer once for all pages and owns the Progress and Display dialogs.
   Each page sets <body data-page="..."> so the right menu link is marked as current. */
(() => {
  "use strict";
  const { esc, store, state, KEY, progress, nextStep } = CL;

  const NAV = [
    ["index", "index.html", "Home"],
    ["pretest", "pretest.html", "Pre-test"],
    ["lessons", "lessons.html", "Lessons"],
    ["lab", "lab.html", "Code Quest"],
    ["assessment", "assessment.html", "Assessment"],
    ["practice", "practice.html", "Practice"],
  ];
  const page = document.body.dataset.page || "";
  if (page === "teacher") NAV.push(["teacher", "teacher.html", "For teachers"]);

  /* ---------- Header (written right here, before the page content is parsed) ---------- */
  const links = NAV.map(
    ([id, href, label]) => `<a href="${href}"${id === page ? ' aria-current="page"' : ""}>${label}</a>`
  ).join("");
  document.currentScript.insertAdjacentHTML(
    "beforebegin",
    `<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap site-header__row">
    <a class="brand" href="index.html"><img src="assets/logo.svg" width="32" height="32" alt=""><span>CodeLearn</span></a>
    <nav class="nav" aria-label="Main">${links}</nav>
    <div class="header-tools">
      <div class="meter" id="meter" role="progressbar" aria-label="Overall progress" aria-valuemin="0" aria-valuemax="100">
        <span id="pText">0%</span><i><b id="pBar"></b></i>
      </div>
      <button type="button" class="btn btn--small" id="btnProgress">Progress</button>
      <button type="button" class="btn btn--small" id="btnDisplay">Display</button>
    </div>
  </div>
</header>`
  );

  function updateMeter() {
    const { percent } = progress();
    document.getElementById("pText").textContent = percent + "%";
    document.getElementById("pBar").style.width = percent + "%";
    document.getElementById("meter").setAttribute("aria-valuenow", percent);
  }

  /* ---------- Dialogs (native <dialog>: focus trap and Esc come free) ---------- */
  function makeDialog(id) {
    const dialog = document.createElement("dialog");
    dialog.id = id;
    dialog.className = "dialog";
    dialog.setAttribute("aria-labelledby", id + "Title");
    dialog.innerHTML = '<div class="dialog__inner"></div>';
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog || e.target.closest("[data-close]")) dialog.close();
    });
    document.body.append(dialog);
    return dialog;
  }
  const fill = (dialog, html) => {
    dialog.firstElementChild.innerHTML = html;
    return dialog;
  };
  CL.makeDialog = makeDialog;

  /* ---------- Progress dialog and certificate ---------- */
  function openProgress() {
    const dialog = document.getElementById("dlgProgress") || makeDialog("dlgProgress");
    const p = progress();
    const quiz = state.quiz;
    const rows = [
      ["Lessons", p.done.lessons, p.total.lessons, `${p.done.lessons} of ${p.total.lessons}`],
      ["Core missions", p.done.missions, p.total.missions, `${p.done.missions} of ${p.total.missions}`],
      ["Tower floors", p.done.floors, p.total.floors, `${p.done.floors} of ${p.total.floors}`, `HTML ${p.floors.html}, CSS ${p.floors.css}, JavaScript ${p.floors.js}`],
      ["Assessment", quiz ? quiz.score : 0, 12, quiz ? `${quiz.score} of 12` : "Not taken"],
      ["Practical webpage", p.done.practical, 1, p.done.practical ? "Complete" : "Not complete"],
    ]
      .map(
        ([label, value, max, text, extra]) =>
          `<div class="progress-row"><div><b>${label}</b><span>${text}</span></div><progress max="${max}" value="${value}" aria-label="${label}"></progress>${extra ? `<small>${extra}</small>` : ""}</div>`
      )
      .join("");
    const next = nextStep();
    fill(
      dialog,
      `<div class="dialog__head"><h2 id="dlgProgressTitle">Your progress</h2><button type="button" class="btn btn--small" data-close>Close</button></div>
<p class="muted">Saved on this device and browser.${state.who ? ` Student code: <b>${esc(state.who)}</b>.` : ""}</p>
${rows}
<p class="progress-total"><b>${p.percent}%</b> of all steps finished</p>
<div class="dialog__section"><h3>Next step</h3><p>${esc(next.note)}</p><a class="btn btn--primary" href="${next.href}">${esc(next.label)}</a></div>
<div class="dialog__section"><h3>Certificate</h3>${
        p.complete
          ? '<p>You finished everything.</p><button type="button" class="btn" id="btnCert">View certificate</button>'
          : '<p class="muted">Unlocks when every lesson, core mission, tower floor, the assessment and the practical webpage are done.</p>'
      }</div>`
    );
    const cert = dialog.querySelector("#btnCert");
    if (cert) cert.addEventListener("click", () => (dialog.close(), openCertificate()));
    dialog.showModal();
  }

  function openCertificate() {
    const dialog = document.getElementById("dlgCert") || makeDialog("dlgCert");
    dialog.classList.add("dialog--certificate");
    const date = new Date().toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
    fill(
      dialog,
      `<div class="certificate">
  <p class="certificate__brand">CodeLearn</p>
  <h2 id="dlgCertTitle">Certificate of completion</h2>
  <p>This certificate is presented to</p>
  <p class="certificate__name">${esc(state.who || "Learner")}</p>
  <p>for completing the CodeLearn pathway: every lesson, the three Code Quest towers, the assessment and the practical webpage.</p>
  <p>Awarded on ${date}</p>
  <div class="certificate__sign"><span>Teacher</span><span>CodeLearn, BTLED-ICT</span></div>
</div>
<div class="actions no-print"><button type="button" class="btn btn--primary" id="btnPrint">Print</button><button type="button" class="btn" data-close>Close</button></div>`
    );
    dialog.querySelector("#btnPrint").addEventListener("click", () => print());
    dialog.showModal();
  }

  /* ---------- Display dialog ---------- */
  function openDisplay() {
    const dialog = document.getElementById("dlgDisplay") || makeDialog("dlgDisplay");
    const prefs = store.get(KEY.prefs, {});
    const theme = prefs.theme === "light" || prefs.theme === "dark" ? prefs.theme : "system";
    const radio = (value, label) =>
      `<label class="choice"><input type="radio" name="theme" value="${value}"${theme === value ? " checked" : ""}> ${label}</label>`;
    fill(
      dialog,
      `<div class="dialog__head"><h2 id="dlgDisplayTitle">Display</h2><button type="button" class="btn btn--small" data-close>Close</button></div>
<form class="stack">
  <label class="field">Text size <output id="scaleOut">${Math.round((prefs.scale || 1) * 100)}%</output>
    <input type="range" id="scale" min="0.9" max="1.3" step="0.1" value="${prefs.scale || 1}"></label>
  <fieldset class="field"><legend>Colors</legend>${radio("system", "Match my device")}${radio("light", "Light")}${radio("dark", "Dark")}</fieldset>
  <label class="choice"><input type="checkbox" id="reduce"${prefs.reduce ? " checked" : ""}> Reduce animations</label>
  <p class="muted">These settings only change this browser. Your progress is not affected.</p>
</form>`
    );
    const apply = () => {
      const next = {
        scale: Number(dialog.querySelector("#scale").value),
        theme: dialog.querySelector('input[name="theme"]:checked').value,
        reduce: dialog.querySelector("#reduce").checked,
      };
      dialog.querySelector("#scaleOut").textContent = Math.round(next.scale * 100) + "%";
      store.set(KEY.prefs, next);
      CL.applyPrefs(next);
    };
    dialog.querySelector("form").addEventListener("input", apply);
    dialog.querySelector("form").addEventListener("submit", (e) => e.preventDefault());
    dialog.showModal();
  }

  /* ---------- Footer and wiring (needs the finished page) ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    document.body.insertAdjacentHTML(
      "beforeend",
      `<footer class="site-footer">
  <div class="horizon" aria-hidden="true"><span class="sprite sprite--hero"></span><span class="sprite sprite--slime"></span></div>
  <div class="site-footer__body">
    <p><b>CodeLearn</b> is a Curriculum Development and Evaluation project for BTLED-ICT.</p>
    <p class="footer-links"><a href="CodeLearn.apk" download>Android app (APK)</a></p>
  </div>
</footer>`
    );
    document.getElementById("btnProgress").addEventListener("click", openProgress);
    document.getElementById("btnDisplay").addEventListener("click", openDisplay);
    updateMeter();
    if (page !== "teacher") CL.sheet.autoSync();
  });
  document.addEventListener("cl:change", updateMeter);

  /* Offline support. The worker is plain static files, so it only runs over http(s). */
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    addEventListener("load", () => navigator.serviceWorker.register("service-worker.js").catch(() => {}));
  }
})();
