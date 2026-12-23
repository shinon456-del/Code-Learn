/* Teacher page: feedback form, improvement plan, and the passcode-protected class records
   (table, CSV/JSON export, Google Sheet tools, reset). */
(() => {
  "use strict";
  const { esc, state, save, store, KEY, log, sheet, CONFIG, toast, nextLearner } = CL;
  const $ = (id) => document.getElementById(id);
  const UNLOCKED = "codelearn.teacher"; // sessionStorage: stays open until the tab is closed
  const status = (message) => ($("sheetStatus").textContent = message);

  /* ---------- Micro-teaching feedback ---------- */
  function renderFeedback() {
    const list = state.fb || [];
    if (!list.length) return ($("fbSummary").innerHTML = "");
    const average = (key) => (list.reduce((sum, f) => sum + f[key], 0) / list.length).toFixed(1);
    const notes = list.filter((f) => f.note).map((f) => `<li>${esc(f.note)} <span class="muted">(${esc(f.who)})</span></li>`);
    $("fbSummary").innerHTML = `<p><b>${list.length} response(s) on this device.</b> Average out of 5: instructions ${average("clear")}, technology ${average("tech")}, could finish the task ${average("done")}.</p>${notes.length ? `<ul>${notes.join("")}</ul>` : ""}`;
  }
  $("fbForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(e.target);
    const entry = {
      who: String(data.get("who")).trim(),
      clear: Number(data.get("clear")),
      tech: Number(data.get("tech")),
      done: Number(data.get("done")),
      note: String(data.get("note")).trim(),
    };
    if (!entry.who) return toast("Type your first name");
    state.fb = [...(state.fb || []), { ...entry, at: new Date().toISOString() }];
    save();
    sheet.send("feedback", entry);
    e.target.reset();
    renderFeedback();
    toast("Feedback saved");
  });
  renderFeedback();

  /* ---------- Improvement plan (editable table, saved as you type) ---------- */
  const planBody = $("plan").tBodies[0];
  const cell = (text) => `<td contenteditable="true">${esc(text)}</td>`;
  const savePlan = () => {
    state.plan = [...planBody.rows].map((row) => [...row.cells].map((c) => c.textContent));
    save();
  };
  if (Array.isArray(state.plan) && Array.isArray(state.plan[0])) {
    planBody.innerHTML = state.plan.map((row) => `<tr>${row.map(cell).join("")}</tr>`).join("");
  }
  planBody.addEventListener("input", savePlan);
  $("addRow").addEventListener("click", () => {
    planBody.insertAdjacentHTML("beforeend", `<tr>${cell("").repeat(3)}</tr>`);
    planBody.lastElementChild.cells[0].focus();
    savePlan();
  });

  /* ---------- Class records ---------- */
  const learners = () => Object.values(log.all()).sort((a, b) => a.name.localeCompare(b.name));
  const score = (result) => (result ? result.score : "");
  const change = (r) => (r.pre && r.post ? r.post.score - r.pre.score : "");
  const signed = (n) => (n === "" ? "" : n > 0 ? "+" + n : String(n));

  function renderLog() {
    const list = learners();
    if (!list.length) return ($("logBox").innerHTML = '<p class="muted">No results on this device yet.</p>');
    const gains = list.map(change).filter((g) => g !== "");
    $("logBox").innerHTML = `<div class="table-wrap"><table>
      <thead><tr><th>Student code</th><th>Pre-test /12</th><th>Post-test /12</th><th>Change</th></tr></thead>
      <tbody>${list.map((r) => `<tr><td>${esc(r.name)}</td><td>${score(r.pre)}</td><td>${score(r.post)}</td><td>${signed(change(r))}</td></tr>`).join("")}</tbody></table></div>
      <p class="muted">${list.length} learner(s).${gains.length ? ` Average change: ${(gains.reduce((a, b) => a + b, 0) / gains.length).toFixed(1)} points.` : ""}</p>`;
  }

  function download(name, type, text) {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([text], { type }));
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  $("exportCsv").addEventListener("click", () => {
    const keys = CL.tests.AREAS.map(([, , key]) => key);
    const labels = CL.tests.AREAS.map(([, label]) => label);
    const header = ["Student code", "Pre-test", "Post-test", "Change", ...labels.map((l) => "Pre " + l), ...labels.map((l) => "Post " + l), "Core missions"];
    const areas = (result) => keys.map((k) => (result && result.parts ? result.parts[k] : ""));
    const rows = learners().map((r) => [r.name, score(r.pre), score(r.post), change(r), ...areas(r.pre), ...areas(r.post), r.post ? (r.post.missions ?? "") : ""]);
    /* A leading apostrophe stops Excel from running text that looks like a formula. */
    const quote = (v) => {
      const text = String(v);
      const safe = typeof v === "string" && /^[=+\-@]/.test(text) ? "'" + text : text;
      return `"${safe.replace(/"/g, '""')}"`;
    };
    download("codelearn-class-results.csv", "text/csv;charset=utf-8", "\ufeff" + [header, ...rows].map((r) => r.map(quote).join(",")).join("\r\n"));
  });

  $("exportData").addEventListener("click", () => {
    const data = { exportedAt: new Date().toISOString(), classLog: log.all(), thisDevice: { state, tower: store.get(KEY.tower) } };
    download("codelearn-class-data.json", "application/json", JSON.stringify(data, null, 2));
  });

  $("sendLog").addEventListener("click", () => {
    if (!sheet.enabled) return status("No sheet is connected. Set SHEET_URL in js/core.js.");
    if (!navigator.onLine) return status("You are offline. Connect to the internet and try again.");
    const records = learners().flatMap((r) =>
      [
        r.pre && { type: "pretest", who: r.name, at: r.pre.at, score: r.pre.score, ...r.pre.parts },
        r.post && { type: "posttest", who: r.name, at: r.post.at, score: r.post.score, ...r.post.parts, missions: r.post.missions },
      ].filter(Boolean)
    );
    if (!records.length) return status("No results to send yet.");
    sheet.post(records).then(
      () => status(`Sent ${records.length} result(s). Open the sheet to check that they arrived.`),
      () => status("Could not send. Check the internet connection.")
    );
  });

  /* The web app answers a script request (JSONP), which is the only reply a browser can read from it. */
  $("testSheet").addEventListener("click", () => {
    if (!sheet.enabled) return status("No sheet is connected. Set SHEET_URL in js/core.js.");
    status("Checking the connection...");
    const callback = "clSheetTest" + Date.now();
    const script = document.createElement("script");
    const finish = (message) => {
      clearTimeout(timer);
      delete window[callback];
      script.remove();
      status(message);
    };
    const timer = setTimeout(() => finish("No answer. Check the internet connection, and that the web app is deployed with access for Anyone."), 10000);
    window[callback] = (reply) => finish((reply && reply.message) || "The sheet answered.");
    script.onerror = () => finish("Could not reach the web app. Check SHEET_URL in js/core.js.");
    script.src = `${CONFIG.SHEET_URL}?callback=${callback}`;
    document.head.append(script);
  });

  if (CONFIG.SHEET_VIEW_URL) {
    $("openSheet").href = CONFIG.SHEET_VIEW_URL;
    $("openSheet").hidden = false;
  }

  $("newLearner").addEventListener("click", nextLearner);
  $("resetAll").addEventListener("click", () => {
    if (!confirm("Erase all CodeLearn data on this device, including the class log and feedback? This cannot be undone.")) return;
    Object.keys(localStorage)
      .filter((key) => key.startsWith("codelearn."))
      .forEach(store.remove);
    sessionStorage.removeItem(UNLOCKED);
    location.reload();
  });

  /* ---------- Passcode gate ---------- */
  function unlock() {
    $("gate").hidden = true;
    $("records").hidden = false;
    renderLog();
  }
  $("gate").addEventListener("submit", (e) => {
    e.preventDefault();
    if ($("gateCode").value !== CONFIG.TEACHER_PASSCODE) return ($("gateMsg").textContent = "That passcode is not correct.");
    sessionStorage.setItem(UNLOCKED, "1");
    unlock();
  });
  if (sessionStorage.getItem(UNLOCKED)) unlock();
})();
