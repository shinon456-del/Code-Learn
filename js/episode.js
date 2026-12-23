/* The animated lesson: a wizard talks through a part while the example code types itself.
   Opened by the lessons page with CL.episode.open(partIndex).

   Narration: assets/audio/lessonNN-lineMM.mp3 is used when it exists (see docs/voice/),
   otherwise the browser's own speech voice reads the line. */
(() => {
  "use strict";
  const { store, KEY, reduced } = CL;
  const BACKGROUND = { HTML: "html", CSS: "css", JavaScript: "js", Final: "html" };

  let dialog;
  let run = 0; // every Replay or Close gets a new number; anything belonging to an older one stops
  let paused = false;
  let clip = null; // the MP3 that is playing
  let clipsMissing = false; // once a file fails to load, stop asking for the others
  let voiceOn = store.getText(KEY.voice) !== "0";
  let part = 0;
  let fx = null; // the magic drawn over the stage
  const $ = (id) => dialog.querySelector("#" + id);
  const synth = window.speechSynthesis || null;

  /* Waits `ms`, not counting time spent paused. Ends early if this run was replaced. */
  const wait = (ms, mine) =>
    new Promise((resolve) => {
      let elapsed = 0;
      const timer = setInterval(() => {
        if (!paused) elapsed += 50;
        if (mine !== run || elapsed >= ms) {
          clearInterval(timer);
          resolve();
        }
      }, 50);
    });

  function silence() {
    if (clip) clip.pause();
    clip = null;
    if (synth) synth.cancel();
  }

  /* Resolves true when the recorded line was played (or the run ended), false if there is no recording. */
  function playClip(line, mine, folder = "") {
    if (!folder && clipsMissing) return Promise.resolve(false);
    const pad = (n) => String(n).padStart(2, "0");
    return new Promise((resolve) => {
      const audio = new Audio(`assets/audio/${folder}lesson${pad(part + 1)}-line${pad(line)}.mp3`);
      clip = audio;
      const finish = (played) => {
        clearInterval(guard);
        if (!played && !folder) clipsMissing = true;
        resolve(played);
      };
      const guard = setInterval(() => {
        if (mine !== run || clip !== audio) {
          /* replaced, closed, or Voice was unticked: stop waiting for this clip */
          audio.pause();
          finish(true);
        }
      }, 100);
      audio.onended = () => finish(true);
      audio.onerror = () => finish(false);
      audio.play().catch(() => finish(false));
    });
  }

  function browserVoice(text, mine) {
    if (synth) {
      synth.cancel();
      const speech = new SpeechSynthesisUtterance(text);
      const voices = synth.getVoices();
      speech.voice =
        voices.find((v) => /daniel|arthur|george|google uk english male|microsoft ryan|microsoft george|\bdavid\b|\bguy\b/i.test(v.name)) ||
        voices.find((v) => /en[-_]GB/i.test(v.lang)) ||
        voices.find((v) => /^en/i.test(v.lang)) ||
        null;
      speech.rate = 0.84; // slow, low and steady: the old wizard
      speech.pitch = 0.62;
      synth.speak(speech);
    }
    return wait(Math.max(2200, text.length * 55), mine);
  }

  /* The Bisaya line, when Bisaya is chosen and this lesson has a translation. */
  function bisaya(line) {
    let lang = "";
    try { lang = localStorage.getItem("codelearn-lang"); } catch (e) {}
    return lang === "0" ? window.BISAYA_LINES?.[part]?.[line - 1] : undefined;
  }

  /* No recording yet: use the device's Filipino voice if it has one, otherwise captions only. */
  function filipinoVoice(text, mine) {
    const voice = synth?.getVoices().find((v) => /^(ceb|fil|tl)/i.test(v.lang));
    if (voice) {
      synth.cancel();
      const speech = new SpeechSynthesisUtterance(text);
      speech.voice = voice;
      speech.lang = voice.lang;
      speech.rate = 0.85;
      synth.speak(speech);
    }
    return wait(Math.max(2500, text.length * 70), mine);
  }

  function emote(name) {
    const img = $("epEmote");
    img.hidden = !name;
    if (name) img.src = `assets/emo/${name}.svg`;
  }

  /* Show a line in the speech bubble and read it. `line` numbers match the audio file names. */
  async function say(text, mood, line, mine) {
    if (mine !== run) return;
    emote(mood);
    const local = bisaya(line);
    $("epSay").textContent = local || text;
    fx.talk(true);
    const hero = $("epHero");
    hero.classList.add("is-talking");
    if (!voiceOn) await wait(Math.max(2200, text.length * 42), mine);
    else if (await playClip(line, mine, local ? "bis/" : "")) await wait(400, mine);
    else if (local) { if (mine === run) await filipinoVoice(local, mine); }
    else if (mine === run) await browserVoice(text, mine);
    if (mine === run) {
      hero.classList.remove("is-talking");
      fx.talk(false);
    }
  }

  async function typeCode(code, mine) {
    const box = $("epCode");
    if (reduced()) {
      box.textContent = code;
      return;
    }
    for (let i = 1; i <= code.length && mine === run; i++) {
      box.textContent = code.slice(0, i);
      await wait(code[i - 1] === "\n" ? 120 : 35, mine);
    }
  }

  const progress = (fraction) => ($("epBar").style.width = fraction * 100 + "%");

  let at = 0; // which line of the lesson is on screen
  let count = 0;

  /* One entry per spoken line, in the same order as the audio files. */
  function segmentsOf(lesson) {
    const list = [{ scene: "greet", mood: "star", text: "Greetings, young coder! Today's goal: " + lesson.goal }, { scene: "idea", mood: "bulb", text: lesson.idea }];
    lesson.steps.forEach((step, k) => list.push({ scene: "step", mood: "bulb", text: `Step ${k + 1}. ${step.say}`, step, k }));
    (lesson.rem || []).forEach((tip) => list.push({ scene: "remember", mood: "check", text: "Remember: " + tip }));
    list.push({ scene: "watch", mood: "bang", text: "Watch out! " + lesson.care });
    list.push({ scene: "turn", mood: "star", text: "Your turn! " + lesson.tr[0] });
    return list;
  }

  /* Plays from line `from` to the end. */
  async function play(from = 0) {
    const mine = ++run;
    silence();
    paused = false;
    const lesson = window.PARTS[part];
    const segments = segmentsOf(lesson);
    count = segments.length;

    $("epPause").textContent = "Pause";
    $("epStage").style.backgroundImage = `url(assets/bg/${BACKGROUND[lesson.g] || "html"}-${part % 3}.webp)`;
    $("epTitle").textContent = `${lesson.g === "Final" ? "Final part" : lesson.g}: ${CL.lessonTitle(lesson.t)}`;
    const frame = $("epFrame");
    frame.setAttribute("sandbox", lesson.js ? "allow-scripts" : "");

    /* Show the code as it stood before this line, so going back or forward stays in step. */
    const done = segments.slice(0, from).filter((s) => s.step).pop();
    $("epCode").textContent = done ? done.step.code : "";
    frame.srcdoc = done ? done.step.page || done.step.code : "";

    for (let i = from; i < segments.length && mine === run; i++) {
      const { scene, mood, text, step, k } = segments[i];
      at = i;
      $("epBack").disabled = i === 0;
      $("epNext").disabled = i === segments.length - 1;
      progress(i / segments.length);
      if (scene === "turn") {
        $("epHero").classList.remove("is-jumping");
        void $("epHero").offsetWidth; // restart the CSS animation
        $("epHero").classList.add("is-jumping");
      }
      fx.scene(scene, lesson.g, step ? k + 1 : 0);
      await say(text, mood, i + 1, mine);
      if (step && mine === run) {
        fx.scene("cast", lesson.g, k + 1);
        await typeCode(step.code, mine);
        if (mine !== run) return;
        frame.srcdoc = step.page || step.code;
        await wait(1800, mine);
      }
    }
    if (mine !== run) return;
    progress(1);
    emote(null);
  }

  function build() {
    dialog = CL.makeDialog("dlgEpisode");
    dialog.classList.add("episode");
    dialog.firstElementChild.innerHTML = `
      <div class="episode__stage" id="epStage">
        <h2 class="episode__title" id="dlgEpisodeTitle"><span id="epTitle"></span></h2>
        <canvas class="episode__fx" id="epFx" aria-hidden="true"></canvas>
        <div class="episode__hero" id="epHero" aria-hidden="true"></div>
        <img class="episode__emote" id="epEmote" alt="" hidden>
        <p class="episode__say" id="epSay" aria-live="polite"></p>
      </div>
      <div class="episode__work">
        <pre class="episode__code" id="epCode"></pre>
        <div class="preview"><span>What you see</span><iframe id="epFrame" title="Result of the code" sandbox></iframe></div>
      </div>
      <div class="episode__controls">
        <button type="button" class="btn btn--small btn--primary" id="epPause">Pause</button>
        <button type="button" class="btn btn--small" id="epBack">Back</button>
        <button type="button" class="btn btn--small" id="epNext">Next</button>
        <button type="button" class="btn btn--small" id="epReplay">Replay</button>
        <label class="episode__voice"><input type="checkbox" id="epVoice"${voiceOn ? " checked" : ""}> Voice</label>
        <div class="episode__bar" aria-hidden="true"><i id="epBar"></i></div>
        <button type="button" class="btn btn--small" data-close>Close</button>
      </div>`;
    fx = CL.episodeFx($("epFx"), $("epHero"), () => paused);
    $("epPause").addEventListener("click", () => {
      paused = !paused;
      $("epPause").textContent = paused ? "Resume" : "Pause";
      if (paused) {
        if (clip) clip.pause();
        if (synth) synth.pause();
      } else {
        if (clip && !clip.ended) clip.play().catch(() => {});
        if (synth) synth.resume();
      }
    });
    $("epReplay").addEventListener("click", () => play());
    $("epBack").addEventListener("click", () => play(Math.max(0, at - 1)));
    $("epNext").addEventListener("click", () => play(Math.min(count - 1, at + 1)));
    $("epVoice").addEventListener("change", (e) => {
      voiceOn = e.target.checked;
      store.setText(KEY.voice, voiceOn ? "1" : "0");
      if (!voiceOn) silence();
    });
    dialog.addEventListener("close", () => {
      run++;
      paused = false;
      silence();
      emote(null);
      fx.stop();
    });
  }

  CL.episode = {
    open(index) {
      if (!dialog) build();
      part = index;
      dialog.showModal();
      play();
    },
  };
})();
