/**
 * CodeLearn: receives results from the website and writes them to a Google Sheet.
 * Setup: docs/SHEET-SETUP.md. After editing this file, redeploy it with a NEW VERSION.
 *
 * Tabs:  Results   one row per student code (pre-test, post-test, change)
 *        Progress  one row per student code, updated while the learner studies
 *        Feedback  one row per feedback form
 */

// Leave empty if you opened this script from the Sheet (Extensions > Apps Script).
// Otherwise paste the sheet ID: the long part of the sheet's URL between /d/ and /edit.
var SHEET_ID = "";

var RESULT_HEAD = ["Student code",
  "Pre /12", "Pre HTML", "Pre CSS", "Pre JavaScript", "Pre Planning",
  "Post /12", "Post HTML", "Post CSS", "Post JavaScript", "Post Planning",
  "Gain", "Missions /3", "Last updated"];
var PROGRESS_HEAD = ["Student code", "Lessons /15", "Parts done", "Missions /3",
  "HTML floors", "CSS floors", "JS floors", "Assessment", "Practical", "XP", "Overall %", "Last updated"];
var FEEDBACK_HEAD = ["Date", "First name", "Clear (1-5)", "Technology helped (1-5)", "Could complete (1-5)", "One improvement"];

function book_() {
  if (SHEET_ID) return SpreadsheetApp.openById(SHEET_ID);
  var book = SpreadsheetApp.getActiveSpreadsheet();
  if (!book) throw new Error("No sheet found. Paste your sheet ID into SHEET_ID at the top of Code.gs, save, and redeploy.");
  return book;
}

/** Opens a tab, adding any missing column headings on the right. Columns are found by name, not position. */
function tab_(name, wanted) {
  var book = book_();
  var sheet = book.getSheetByName(name) || book.insertSheet(name);
  var width = sheet.getLastColumn();
  var head = width ? sheet.getRange(1, 1, 1, width).getValues()[0] : [];
  // Older sheets called the first Results column "Name".
  if (wanted[0] === "Student code" && head.indexOf("Student code") < 0 && head[0] === "Name") {
    head[0] = "Student code";
    sheet.getRange(1, 1).setValue("Student code");
  }
  var missing = wanted.filter(function (h) { return head.indexOf(h) < 0; });
  if (missing.length) {
    sheet.getRange(1, head.length + 1, 1, missing.length).setValues([missing]).setFontWeight("bold");
    sheet.setFrozenRows(1);
    head = head.concat(missing);
  }
  return { sheet: sheet, head: head };
}

/** Stops text typed by a learner from being run as a spreadsheet formula. */
function safe_(v) {
  if (v === undefined || v === null) return "";
  if (typeof v !== "string") return v;
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function norm_(s) {
  return String(s || "").trim().replace(/\s+/g, " ").toLowerCase();
}

/** The row for a student code, creating it if it is new. */
function rowFor_(tab, who) {
  var column = tab.head.indexOf("Student code") + 1;
  var last = tab.sheet.getLastRow();
  if (last > 1) {
    var codes = tab.sheet.getRange(2, column, last - 1, 1).getValues();
    for (var i = 0; i < codes.length; i++) {
      if (norm_(codes[i][0]) === norm_(who)) return i + 2;
    }
  }
  var row = Math.max(last, 1) + 1;
  tab.sheet.getRange(row, column).setValue(safe_(who));
  return row;
}

function write_(tab, row, values) {
  Object.keys(values).forEach(function (name) {
    var column = tab.head.indexOf(name) + 1;
    if (column) tab.sheet.getRange(row, column).setValue(values[name]);
  });
}

function read_(tab, row, name) {
  return tab.sheet.getRange(row, tab.head.indexOf(name) + 1).getValue();
}

function saveResult_(r) {
  var tab = tab_("Results", RESULT_HEAD);
  var row = rowFor_(tab, r.who);
  var when = r.type === "pretest" ? "Pre" : "Post";
  var values = { "Last updated": new Date() };
  values[when + " /12"] = safe_(r.score);
  values[when + " HTML"] = safe_(r.ilo1);
  values[when + " CSS"] = safe_(r.css);
  values[when + " JavaScript"] = safe_(r.js);
  values[when + " Planning"] = safe_(r.ilo3);
  if (when === "Post") values["Missions /3"] = safe_(r.missions);
  write_(tab, row, values);
  var pre = read_(tab, row, "Pre /12");
  var post = read_(tab, row, "Post /12");
  if (pre !== "" && post !== "") write_(tab, row, { "Gain": Number(post) - Number(pre) });
}

function saveProgress_(r) {
  var tab = tab_("Progress", PROGRESS_HEAD);
  write_(tab, rowFor_(tab, r.who), {
    "Lessons /15": safe_(r.lessons),
    "Parts done": "'" + String(r.lessonList || ""), // keep "1,2,3" as text, not a number
    "Missions /3": safe_(r.missions),
    "HTML floors": safe_(r.html),
    "CSS floors": safe_(r.css),
    "JS floors": safe_(r.js),
    "Assessment": r.assessment ? "Done" : "",
    "Practical": r.practical ? "Done" : "",
    "XP": safe_(r.xp),
    "Overall %": safe_(r.overall),
    "Last updated": new Date()
  });
}

function saveFeedback_(r) {
  var tab = tab_("Feedback", FEEDBACK_HEAD);
  write_(tab, Math.max(tab.sheet.getLastRow(), 1) + 1, {
    "Date": new Date(r.at || Date.now()),
    "First name": safe_(r.who),
    "Clear (1-5)": safe_(r.clear),
    "Technology helped (1-5)": safe_(r.tech),
    "Could complete (1-5)": safe_(r.done),
    "One improvement": safe_(r.note)
  });
}

var HANDLERS = { pretest: saveResult_, posttest: saveResult_, progress: saveProgress_, feedback: saveFeedback_ };

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var records = JSON.parse(e.postData.contents);
    [].concat(records).forEach(function (r) {
      if (r && r.who && HANDLERS.hasOwnProperty(r.type)) HANDLERS[r.type](r);
    });
    return ContentService.createTextOutput("ok");
  } finally {
    lock.releaseLock();
  }
}

/** The teacher page's "Test Google Sheet connection" button calls this. */
function doGet(e) {
  var reply;
  try {
    reply = { ok: true, message: "Connected to the sheet \"" + book_().getName() + "\"." };
  } catch (error) {
    reply = { ok: false, message: error.message };
  }
  var callback = e && e.parameter && e.parameter.callback;
  if (callback) {
    return ContentService.createTextOutput(callback.replace(/[^\w.]/g, "") + "(" + JSON.stringify(reply) + ")")
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(reply.message);
}
