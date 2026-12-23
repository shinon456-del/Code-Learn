/* Free practice: live preview, autosave, download. */
(function () {
  const START = "<!doctype html>\n<html>\n<head>\n  <title>My page</title>\n  <style>\n    body { font-family: sans-serif; }\n  </style>\n</head>\n<body>\n  <h1>My page</h1>\n</body>\n</html>";
  const code = document.getElementById("code"), out = document.getElementById("out");
  let saved;
  try { saved = localStorage.getItem("codelearn-practice"); } catch (e) {}
  code.value = saved ?? START;
  const editor = CL.editor(code);
  const update = () => {
    out.srcdoc = code.value;
    try { localStorage.setItem("codelearn-practice", code.value); } catch (e) {}
  };
  code.addEventListener("input", update);
  // Undo, redo and other toolbar buttons change the text too.
  editor.root.addEventListener("click", () => setTimeout(update));
  update();
  document.getElementById("reset").onclick = (e) => {
    const b = e.target;
    if (b.textContent === "Start over") return (b.textContent = "Press again to erase");
    editor.set(START);
    b.textContent = "Start over";
    update();
  };
  document.getElementById("dl").onclick = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([code.value], { type: "text/html" }));
    a.download = "my-page.html";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
})();
