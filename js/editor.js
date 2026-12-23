/* CodeLearn code editor. One component for every code box on the site.
   Wraps a <textarea> with line numbers, Tab to indent and optional Undo / Redo / Copy buttons.
   Call CL.editor(textarea) from a page script; it returns { root, textarea, set(value) }. */
(() => {
  "use strict";
  const HISTORY_LIMIT = 60;

  function createEditor(textarea, { tools = true } = {}) {
    const root = document.createElement("div");
    root.className = "editor";
    const body = document.createElement("div");
    body.className = "editor__body";
    const gutter = document.createElement("div");
    gutter.className = "editor__gutter";
    gutter.setAttribute("aria-hidden", "true");
    textarea.before(root);
    body.append(gutter, textarea);
    root.append(body);
    textarea.setAttribute("wrap", "off");
    textarea.setAttribute("autocomplete", "off");
    textarea.setAttribute("autocapitalize", "off");
    textarea.setAttribute("autocorrect", "off");
    textarea.spellcheck = false;

    let history = [textarea.value];
    let at = 0;
    let tabLeavesBox = false; // Esc, then Tab moves focus on instead of indenting (keyboard users would be trapped otherwise)

    const numberLines = () => {
      const count = Math.max(1, textarea.value.split("\n").length);
      gutter.textContent = Array.from({ length: count }, (_, i) => i + 1).join("\n");
    };
    const remember = () => {
      if (history[at] === textarea.value) return;
      history = history.slice(0, at + 1);
      history.push(textarea.value);
      if (history.length > HISTORY_LIMIT) history.shift();
      at = history.length - 1;
    };
    const goTo = (index) => {
      at = index;
      textarea.value = history[at];
      textarea.dispatchEvent(new Event("input", { bubbles: true }));
      textarea.focus();
    };

    textarea.addEventListener("input", () => {
      remember();
      numberLines();
    });
    textarea.addEventListener("scroll", () => {
      gutter.scrollTop = textarea.scrollTop;
    });
    textarea.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        tabLeavesBox = true;
        return;
      }
      if (e.key === "Tab" && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey && !tabLeavesBox) {
        e.preventDefault();
        textarea.setRangeText("  ", textarea.selectionStart, textarea.selectionEnd, "end");
        textarea.dispatchEvent(new Event("input", { bubbles: true }));
        return;
      }
      tabLeavesBox = false;
    });

    if (tools) {
      const bar = document.createElement("div");
      bar.className = "editor__tools";
      bar.innerHTML =
        '<button type="button" data-act="undo">Undo</button><button type="button" data-act="redo">Redo</button><button type="button" data-act="copy">Copy code</button>';
      root.prepend(bar);
      bar.addEventListener("click", (e) => {
        const button = e.target.closest("button");
        if (!button) return;
        const act = button.dataset.act;
        if (act === "undo" && at > 0) goTo(at - 1);
        else if (act === "redo" && at < history.length - 1) goTo(at + 1);
        else if (act === "copy") copy(button);
      });
    }

    function copy(button) {
      const done = () => {
        button.textContent = "Copied";
        setTimeout(() => (button.textContent = "Copy code"), 1200);
      };
      const fallback = () => {
        textarea.select();
        document.execCommand("copy");
        done();
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(textarea.value).then(done, fallback);
      else fallback();
    }

    numberLines();
    return {
      root,
      textarea,
      /* Replace the code (a new floor, Reset, a new lesson). Starts a fresh Undo history. */
      set(value) {
        textarea.value = value;
        history = [value];
        at = 0;
        numberLines();
      },
    };
  }

  CL.editor = createEditor;
})();
