/* Certificate of completion, drawn on a canvas. Unlocks when every lesson part is done.
   To show the university's official logo, save it as assets/ustp-logo.png (ask permission first). */
(() => {
  "use strict";
  const W = 1600, H = 1131;
  const NAVY = "#14214a", GOLD = "#e0a92e", PAPER = "#fbf7ea";
  const canvas = document.getElementById("cert");
  const g = canvas.getContext("2d");
  const input = document.getElementById("certName");
  const button = document.getElementById("certSave");
  const total = window.PARTS.length;
  const count = Math.min(total, new Set(CL.state.lessons).size);
  const complete = count === total;
  const date = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

  const load = (src) =>
    new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });

  const box = (x, y, w, h, color) => {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  };
  function text(value, y, size, font, color = NAVY, x = W / 2, max = 1300) {
    g.font = `${size}px ${font}`;
    g.fillStyle = color;
    g.textAlign = "center";
    g.fillText(value, x, y, max);
  }
  /* Pixel art from rows of characters. */
  function pixels(rows, x, y, size, colors) {
    rows.forEach((row, j) => [...row].forEach((c, i) => colors[c] && box(x + i * size, y + j * size, size, size, colors[c])));
  }

  /* CodeLearn's own seal: a gold pixel ring around an open book and a code mark. */
  function seal(cx, cy) {
    const s = 8;
    for (let y = -12; y <= 12; y++)
      for (let x = -12; x <= 12; x++) {
        const d = Math.hypot(x, y);
        if (d <= 12.3) box(cx + x * s - 4, cy + y * s - 4, s, s, d > 10.6 ? GOLD : d > 9.6 ? PAPER : NAVY);
      }
    pixels(["..g.......g..", ".g....g....g.", "g....g......g", ".g..g......g.", "..g.......g..", ".............", "wwwww...wwwww", "wggggw.wggggw", "wwwwwwwwwwwww", "wggggwwwggggw", ".wwwwwwwwwww."], cx - 52, cy - 46, 8, { g: GOLD, w: "#fff" });
  }

  function frame() {
    box(0, 0, W, H, NAVY);
    box(24, 24, W - 48, H - 48, GOLD);
    box(40, 40, W - 80, H - 80, PAPER);
    box(64, 64, W - 128, 6, NAVY);
    box(64, H - 70, W - 128, 6, NAVY);
    box(64, 64, 6, H - 128, NAVY);
    box(W - 70, 64, 6, H - 128, NAVY);
    [[40, 40], [W - 120, 40], [40, H - 120], [W - 120, H - 120]].forEach(([x, y]) => {
      box(x, y, 80, 80, NAVY);
      box(x + 16, y + 16, 48, 48, GOLD);
      box(x + 32, y + 32, 16, 16, NAVY);
    });
  }

  let art = [];
  function draw() {
    const [logo, wizard] = art;
    const name = input.value.trim().replace(/\s+/g, " ");
    g.imageSmoothingEnabled = false;
    frame();
    if (logo) {
      const k = Math.min(190 / logo.width, 190 / logo.height);
      g.imageSmoothingEnabled = true;
      g.drawImage(logo, 250 - (logo.width * k) / 2, 210 - (logo.height * k) / 2, logo.width * k, logo.height * k);
      g.imageSmoothingEnabled = false;
    } else seal(250, 210);
    seal(1350, 210);
    const title = '"Jersey 15", monospace';
    const body = '"Atkinson Hyperlegible", sans-serif';
    text("University of Science and Technology", 165, 34, body, NAVY, W / 2, 800);
    text("of Southern Philippines", 210, 34, body, NAVY, W / 2, 800);
    text("CodeLearn", 270, 48, title, "#a8740f");
    text("Certificate of Completion", 420, 112, title);
    box(500, 450, 600, 8, GOLD);
    text("This certificate is proudly presented to", 535, 34, body);
    text(name || "Your name", 650, 100, title, name ? NAVY : "#a9a9b8");
    box(350, 682, 900, 4, NAVY);
    text(`for completing all ${total} lessons in HTML, CSS and JavaScript,`, 755, 34, body);
    text("a Curriculum Development and Evaluation project of BTLED-ICT.", 805, 34, body);
    text(date, 950, 34, body, NAVY, 800);
    box(640, 968, 320, 3, NAVY);
    text("Date issued", 1005, 26, body, NAVY, 800);
    if (wizard) g.drawImage(wizard, 140, 800, 62 * 3, 79 * 3);
    pixels([".....s.....", "....sss....", "sssssssssss", ".sssssssss.", "..sssssss..", "..sss.sss..", ".ss.....ss."], 1300, 880, 12, { s: GOLD });
    if (!complete) {
      g.save();
      g.translate(W / 2, H / 2);
      g.rotate(-0.35);
      text("PREVIEW", 0, 300, title, "rgba(160,40,40,.22)", 0);
      g.restore();
    }
    button.disabled = !(complete && name);
  }

  document.getElementById("certNote").textContent = complete
    ? "You finished every lesson. Type your name, then download your certificate."
    : `Finish all the lessons to unlock the download. ${count} of ${total} parts done.`;
  input.addEventListener("input", draw);
  button.addEventListener("click", () => {
    canvas.toBlob((blob) => {
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "CodeLearn-certificate.png";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    });
  });
  draw();
  Promise.all([
    load("assets/ustp-logo.png"),
    load("assets/wizard-single.png"),
    document.fonts.load('40px "Jersey 15"'),
    document.fonts.load('40px "Atkinson Hyperlegible"'),
  ]).then((loaded) => {
    art = loaded;
    draw();
  });
})();
