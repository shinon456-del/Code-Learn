/* Code Quest sound: short beeps for actions and a looping chiptune, both made live with the Web Audio API
   (there are no sound files). CL.createSound(game) takes a function that reports
   { tower, floor, muted, musicOff, playing } so the music can follow the game. */
(() => {
  "use strict";

  /* Each tower has its own tempo and four-chord loop. A chord is [MIDI root note, 1 if minor]. */
  const THEMES = {
    html: { bpm: 112, chords: [[48, 0], [45, 1], [41, 0], [43, 0]] },
    css: { bpm: 100, chords: [[50, 0], [45, 0], [47, 1], [43, 0]] },
    js: { bpm: 132, chords: [[45, 1], [41, 0], [48, 0], [43, 0]] },
  };
  /* Boss floors play a faster D minor theme; floor 50 is faster still, with a doubled lead. */
  const BOSS_CHORDS = [[50, 1], [46, 0], [48, 0], [45, 0]];
  const pitch = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

  CL.createSound = (game) => {
    let ctx = null; // AudioContext, created on the first click or sound
    let master = null;
    let noise = null;
    let timer = 0;
    let nextTime = 0;
    let step = 0; // eighth note within the bar
    let bar = 0;
    let bossLevel = 0;
    let unlocked = false; // browsers only allow sound after a user gesture
    const context = () => (ctx = ctx || new (window.AudioContext || window.webkitAudioContext)());

    /* One oscillator note into `out`, fading out over `duration` seconds. */
    function tone(at, midiOrHz, duration, type, volume, out, isHz) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = isHz ? midiOrHz : pitch(midiOrHz);
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.linearRampToValueAtTime(volume, at + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
      osc.connect(gain);
      gain.connect(out);
      osc.start(at);
      osc.stop(at + duration + 0.02);
    }

    function beep(hz, duration = 0.12, type = "square") {
      if (game().muted) return;
      // Browsers keep audio paused until the first tap or key press.
      if (ctx && ctx.state === "suspended") ctx.resume();
      try {
        context();
        tone(ctx.currentTime, hz, duration, type, 0.05, ctx.destination, true);
      } catch {
        /* no audio on this device */
      }
    }

    const fanfare = () => [523, 659, 784, 1047].forEach((hz, i) => setTimeout(() => beep(hz, 0.18, "triangle"), i * 110));

    /* ---------- Drums ---------- */
    function hat(at, volume, duration = 0.05) {
      const source = ctx.createBufferSource();
      const gain = ctx.createGain();
      source.buffer = noise;
      gain.gain.setValueAtTime(volume, at);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
      source.connect(gain);
      gain.connect(master);
      source.start(at);
      source.stop(at + duration + 0.01);
    }
    function snare(at) {
      hat(at, 0.08, 0.14);
      tone(at, 190, 0.1, "triangle", 0.06, master, true);
    }
    function kick(at) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.setValueAtTime(130, at);
      osc.frequency.exponentialRampToValueAtTime(40, at + 0.12);
      gain.gain.setValueAtTime(0.09, at);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.14);
      osc.connect(gain);
      gain.connect(master);
      osc.start(at);
      osc.stop(at + 0.16);
    }

    /* ---------- Music ---------- */
    const note = (at, midi, duration, type, volume) => tone(at, midi, duration, type, volume, master);

    function bossNote(at, finalBoss) {
      const [root, minor] = BOSS_CHORDS[bar % 4];
      const chord = [0, minor ? 3 : 4, 7, 12];
      const lead = bar % 2 ? [3, 2, 1, 2, 3, 1, 0, 1][step] : [0, 2, 1, 3, 2, 1, 3, 2][step];
      note(at, root - 12, 0.13, "square", step % 2 ? 0.05 : 0.08);
      if (step % 2 === 0) kick(at);
      if (step === 2 || step === 6) snare(at);
      hat(at, 0.03);
      note(at, root + 12 + chord[lead], 0.12, "sawtooth", 0.022);
      if (step === 0) note(at, root + 24, 0.55, "square", 0.02);
      if (finalBoss && step % 2 === 0) note(at, root + 24 + chord[lead], 0.1, "square", 0.02);
    }

    function towerNote(at, theme) {
      const [root, minor] = theme.chords[bar % 4];
      const chord = [0, minor ? 3 : 4, 7, 12];
      const lead = (bar % 2 ? [0, 2, 1, 2, 3, 2, 1, 2] : [0, 1, 2, 1, 2, 1, 0, 1])[step];
      if (step === 0 || step === 4) {
        note(at, root - 12, 0.28, "square", 0.05);
        kick(at);
      }
      if (step === 6 && bar % 2) note(at, root - 5, 0.2, "square", 0.04);
      note(at, root + 24 + chord[lead % 4], 0.2, "triangle", 0.05);
      if (step % 2) hat(at, 0.02);
    }

    /* Schedules the next quarter second of notes. */
    function tick() {
      const { tower, floor } = game();
      const level = floor % 10 === 0 ? (floor === 50 ? 2 : 1) : 0;
      if (level !== bossLevel) {
        bossLevel = level;
        step = bar = 0;
        nextTime = ctx.currentTime + 0.06;
        master.gain.setTargetAtTime(level ? 0.75 : 0.55, ctx.currentTime, 0.15);
      }
      const theme = THEMES[tower] || THEMES.html;
      const eighth = 60 / (level === 2 ? 176 : level === 1 ? 156 : theme.bpm) / 2;
      while (nextTime < ctx.currentTime + 0.25) {
        if (level) bossNote(nextTime, level === 2);
        else towerNote(nextTime, theme);
        nextTime += eighth;
        if (++step === 8) {
          step = 0;
          bar++;
        }
      }
    }

    function start() {
      master = ctx.createGain();
      master.gain.value = 0;
      master.connect(ctx.destination);
      master.gain.linearRampToValueAtTime(0.55, ctx.currentTime + 0.8);
      if (!noise) {
        noise = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate);
        const data = noise.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      }
      nextTime = ctx.currentTime + 0.1;
      step = bar = 0;
      timer = setInterval(tick, 50);
    }

    function stop() {
      clearInterval(timer);
      timer = 0;
      const old = master;
      old.gain.cancelScheduledValues(ctx.currentTime);
      old.gain.setTargetAtTime(0, ctx.currentTime, 0.1);
      setTimeout(() => old.disconnect(), 600);
    }

    /* Starts or stops the music to match the game. */
    function sync() {
      const { muted, musicOff, playing } = game();
      const wanted = unlocked && ctx && playing && !muted && !musicOff && !document.hidden;
      if (wanted && !timer) start();
      else if (!wanted && timer) stop();
    }

    document.addEventListener(
      "pointerdown",
      () => {
        if (unlocked) return;
        unlocked = true;
        try {
          context().resume();
        } catch {
          /* no audio on this device */
        }
      },
      true
    );
    setInterval(sync, 400);

    return { beep, fanfare, sync };
  };
})();
