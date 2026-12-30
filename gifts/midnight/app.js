(() => {
  const G = window.GIFT || {};
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const screens = [...document.querySelectorAll(".screen")];
  const hearts = document.getElementById("hearts");
  const backBtn = document.getElementById("back-btn");
  const wipe = document.getElementById("wipe");
  const confettiBox = document.getElementById("confetti");
  let page = 0;

  screens.forEach((_, i) => {
    const h = document.createElement("i");
    if (i === 0) h.classList.add("on");
    hearts.appendChild(h);
  });

  function burst(n = 80) {
    const colors = [G.colors?.hotPink || "#ff2d95", "#ff6ad5", "#8b5cf6", "#22d3ee", "#c4b5fd", "#5eead4", "#fff"];
    for (let i = 0; i < n; i += 1) {
      const p = document.createElement("i");
      p.style.left = `${Math.random() * 100}%`;
      p.style.width = `${5 + Math.random() * 9}px`;
      p.style.height = `${7 + Math.random() * 10}px`;
      p.style.background = colors[i % colors.length];
      p.style.animationDuration = `${1.4 + Math.random() * 1.6}s`;
      p.style.borderRadius = Math.random() > 0.4 ? "2px" : "50%";
      confettiBox.appendChild(p);
      setTimeout(() => p.remove(), 3200);
    }
  }

  function go(next, { skipWipe } = {}) {
    if (next < 0 || next >= screens.length || next === page) return;
    const change = () => {
      screens[page].classList.remove("active");
      screens[page].hidden = true;
      page = next;
      screens[page].hidden = false;
      requestAnimationFrame(() => screens[page].classList.add("active"));
      hearts.querySelectorAll("i").forEach((el, i) => el.classList.toggle("on", i <= page));
      backBtn.hidden = page === 0;
      if (page === 3) {
        document.getElementById("letter").classList.add("open");
        setTimeout(() => {
          document.getElementById("to-meter").hidden = false;
        }, reduce ? 0 : 900);
      }
      if (page >= 3 && (playing || startedOnce)) {
        document.getElementById("mini-player").hidden = false;
      }
    };
    if (reduce || skipWipe) {
      change();
      return;
    }
    wipe.classList.remove("go");
    void wipe.offsetWidth;
    wipe.classList.add("go");
    setTimeout(() => {
      change();
      setTimeout(() => wipe.classList.remove("go"), 200);
    }, 280);
  }

  backBtn.addEventListener("click", () => go(page - 1, { skipWipe: true }));
  document.querySelectorAll("[data-next]").forEach((btn) => {
    btn.addEventListener("click", () => go(page + 1));
  });

  function openEnvelope() {
    document.getElementById("envelope").classList.add("open");
    burst(110);
    setTimeout(() => go(1), reduce ? 0 : 850);
  }
  document.getElementById("open-envelope").addEventListener("click", openEnvelope);
  document.getElementById("open-envelope-btn").addEventListener("click", openEnvelope);

  const spark = document.getElementById("sparkles");
  const trail = document.getElementById("trail");
  const sctx = spark.getContext("2d");
  const tctx = trail.getContext("2d");
  let stars = [];
  let glints = [];

  function sizeCanvases() {
    [spark, trail].forEach((c) => {
      c.width = window.innerWidth;
      c.height = window.innerHeight;
    });
  }
  function star(ctx, x, y, r, a) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = a;
    ctx.shadowColor = "#fff";
    ctx.shadowBlur = r * 3;
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    for (let i = 0; i < 4; i += 1) {
      ctx.rotate(Math.PI / 2);
      ctx.moveTo(0, 0);
      ctx.lineTo(-r * 0.18, -r * 0.18);
      ctx.lineTo(0, -r);
      ctx.lineTo(r * 0.18, -r * 0.18);
    }
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(1.1, r * 0.16), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  function seedStars() {
    stars = Array.from({ length: 48 }, () => ({
      x: Math.random() * spark.width,
      y: Math.random() * spark.height * 0.75,
      r: 4 + Math.random() * 14,
      a: Math.random(),
      s: 0.02 + Math.random() * 0.05,
      wait: Math.random() * 4,
    }));
  }
  function drawWorld() {
    sctx.clearRect(0, 0, spark.width, spark.height);
    stars.forEach((p) => {
      p.wait -= 0.016;
      if (p.wait < 0) p.a += p.s;
      const alpha = p.wait > 0 ? 0 : Math.max(0, Math.sin(p.a));
      if (alpha > 0.05) star(sctx, p.x, p.y, p.r, alpha);
      if (p.a > Math.PI) {
        p.a = 0;
        p.wait = 0.4 + Math.random() * 3.5;
        p.x = Math.random() * spark.width;
        p.y = Math.random() * spark.height * 0.78;
        p.r = 4 + Math.random() * 14;
      }
    });
    tctx.clearRect(0, 0, trail.width, trail.height);
    glints = glints.filter((g) => g.life > 0);
    glints.forEach((g) => {
      g.life -= 0.03;
      g.y -= 0.4;
      star(tctx, g.x, g.y, g.r, g.life);
    });
    if (!reduce) requestAnimationFrame(drawWorld);
  }
  sizeCanvases();
  seedStars();
  drawWorld();
  window.addEventListener("resize", () => {
    sizeCanvases();
    seedStars();
  });
  window.addEventListener("pointermove", (e) => {
    if (reduce) return;
    if (Math.random() > 0.45) return;
    glints.push({
      x: e.clientX + (Math.random() * 14 - 7),
      y: e.clientY + (Math.random() * 14 - 7),
      r: 5 + Math.random() * 10,
      life: 1,
    });
  });

  const NOTES = { C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392, A4: 440, Bb4: 466.16, C5: 523.25 };
  const Q = 0.55;
  const E = 0.28;
  const H = 1.05;
  const melody = [
    ["C4", E], ["C4", E], ["D4", Q], ["C4", Q], ["F4", Q], ["E4", H],
    ["C4", E], ["C4", E], ["D4", Q], ["C4", Q], ["G4", Q], ["F4", H],
    ["C4", E], ["C4", E], ["C5", Q], ["A4", Q], ["F4", Q], ["E4", Q], ["D4", H],
    ["Bb4", E], ["Bb4", E], ["A4", Q], ["F4", Q], ["G4", Q], ["F4", H],
  ];
  const words = [
    "Happy", "birthday", "to", "you,",
    "Happy", "birthday", "to", "you,",
    "Happy", "birthday,", "dear", "Rachel,",
    "Happy", "birthday", "to", "you!",
    "May", "the", "sky", "where", "you", "go",
    "Turn", "as", "pink", "as", "your", "glow,",
    "Happy", "birthday,", "dear", "Rachel,",
    "Your", "girl", "loves", "you", "so!",
  ];
  const wordStarts = [];
  (function mapWords() {
    const groups = [
      2, 2, 1, 1, 2, 2, 1, 1, 2, 2, 1, 2, 2, 2, 1, 1,
      1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 1, 2, 2, 1, 1, 1, 1,
    ];
    let t = 4 * Q;
    let note = 0;
    const allNotes = [...melody, ...melody];
    groups.forEach((count) => {
      wordStarts.push(t);
      for (let n = 0; n < count; n += 1) {
        t += (allNotes[note] || ["C4", Q])[1] + 0.04;
        note += 1;
      }
    });
  })();
  const songLen = 4 * Q + melody.reduce((s, n) => s + n[1] + 0.04, 0) * 2;

  let playing = false;
  let startedOnce = false;
  let startAt = 0;
  let loopTimer;
  let progressTimer;
  let speakTimers = [];
  let chosenVoice = null;
  const cd = document.getElementById("cd");
  const waves = document.getElementById("waves");
  const playBtn = document.getElementById("play-btn");
  const pauseBtn = document.getElementById("pause-btn");
  const fill = document.getElementById("bar-fill");
  const karaoke = document.getElementById("karaoke");
  const mini = document.getElementById("mini-player");
  const miniCd = document.getElementById("mini-cd");
  const miniToggle = document.getElementById("mini-toggle");
  const miniState = document.getElementById("mini-state");
  let fileAudio;

  function stopOsc() {
    oscs.forEach((o) => {
      try { o.stop(); } catch { /* noop */ }
    });
    oscs = [];
  }
  function beep(ctx, t, freq, dur, type = "triangle", gain = 0.11) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(ctx.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
    oscs.push(o);
  }
  function schedule(ctx, when) {
    for (let i = 0; i < 4; i += 1) {
      beep(ctx, when + i * Q, 180, 0.12, "sine", 0.08);
    }
    let t = when + 4 * Q;
    const playOnce = () => {
      melody.forEach(([name, dur]) => {
        beep(ctx, t, NOTES[name], dur, "triangle", 0.13);
        beep(ctx, t, NOTES[name] * 2, dur * 0.85, "sine", 0.04);
        t += dur + 0.04;
      });
    };
    playOnce();
    playOnce();
  }
  function uiPlay(on) {
    cd.classList.toggle("spin", on);
    waves.classList.toggle("live", on);
    miniCd.classList.toggle("spin", on);
    playBtn.hidden = on;
    pauseBtn.hidden = !on;
    miniToggle.textContent = on ? "❚❚" : "▶";
    miniState.textContent = on ? "Playing" : "Paused";
  }
  function lyricTick() {
    if (!playing || !audioCtx) return;
    const elapsed = (audioCtx.currentTime - startAt) % songLen;
    fill.style.width = `${(elapsed / songLen) * 100}%`;
    let idx = 0;
    wordStarts.forEach((t, i) => {
      if (elapsed >= t) idx = i;
    });
    karaoke.innerHTML = words
      .map((w, i) => (i === idx ? `<b>${w}</b>` : w))
      .join(" ");
  }
  function playSynth() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
    stopOsc();
    playing = true;
    startedOnce = true;
    startAt = audioCtx.currentTime;
    schedule(audioCtx, startAt);
    const run = () => {
      if (!playing) return;
      startAt = audioCtx.currentTime;
      schedule(audioCtx, startAt);
      loopTimer = setTimeout(run, songLen * 1000);
    };
    loopTimer = setTimeout(run, songLen * 1000);
    uiPlay(true);
    document.getElementById("to-letter").hidden = false;
    if (page >= 3) mini.hidden = false;
    clearInterval(progressTimer);
    progressTimer = setInterval(lyricTick, 80);
  }
  function playFile() {
    if (!fileAudio) {
      fileAudio = new Audio(G.audioFile);
      fileAudio.loop = true;
    }
    fileAudio.play();
    playing = true;
    startedOnce = true;
    uiPlay(true);
    document.getElementById("to-letter").hidden = false;
    karaoke.textContent = "Happy birthday, dear Rachel...";
    fileAudio.ontimeupdate = () => {
      if (fileAudio.duration) fill.style.width = `${(fileAudio.currentTime / fileAudio.duration) * 100}%`;
    };
  }
  function playSong() {
    if (G.audioFile) playFile();
    else playSynth();
  }
  function pauseSong() {
    playing = false;
    stopOsc();
    clearTimeout(loopTimer);
    if (fileAudio) fileAudio.pause();
    uiPlay(false);
  }
  playBtn.addEventListener("click", playSong);
  pauseBtn.addEventListener("click", pauseSong);
  miniToggle.addEventListener("click", () => (playing ? pauseSong() : playSong()));
  miniCd.addEventListener("click", () => (playing ? pauseSong() : playSong()));
  document.getElementById("to-letter").addEventListener("click", () => {
    mini.hidden = false;
    go(3);
  });
  document.getElementById("to-meter").addEventListener("click", () => go(4));

  const steps = ["100%", "200%", "500%", "1,000%", "5,000%", "10,000%", "INFINITY!!!"];
  document.getElementById("meter-btn").addEventListener("click", () => {
    const el = document.getElementById("meter");
    steps.forEach((v, i) => {
      setTimeout(() => {
        el.textContent = v;
        burst(i === steps.length - 1 ? 120 : 24);
        if (i === steps.length - 1) {
          document.getElementById("meter-copy").hidden = false;
          document.getElementById("meter-sub").hidden = false;
          document.getElementById("to-dose").hidden = false;
        }
      }, i * 480);
    });
  });

  const pool = [...(G.compliments || [])];
  let lastMsg = -1;
  const holo = document.getElementById("holo");
  function remind() {
    let i = Math.floor(Math.random() * pool.length);
    if (i === lastMsg) i = (i + 1) % pool.length;
    lastMsg = i;
    holo.classList.remove("flip");
    void holo.offsetWidth;
    holo.classList.add("flip");
    holo.innerHTML = `<span>${pool[i]}</span>`;
    document.getElementById("to-wish").hidden = false;
  }
  document.getElementById("remind-btn").addEventListener("click", remind);
  holo.addEventListener("click", remind);

  const candleWrap = document.getElementById("candles");
  for (let i = 0; i < 5; i += 1) {
    const b = document.createElement("button");
    b.className = "candle";
    b.type = "button";
    b.setAttribute("aria-label", `Blow out candle ${i + 1}`);
    b.innerHTML = '<span class="flame"></span>';
    b.addEventListener("click", () => {
      if (b.classList.contains("out")) return;
      b.classList.add("out");
      const smoke = document.createElement("span");
      smoke.className = "smoke";
      b.appendChild(smoke);
      setTimeout(() => smoke.remove(), 1200);
      if ([...candleWrap.children].every((c) => c.classList.contains("out"))) {
        document.body.classList.add("night");
        document.getElementById("wish-copy").hidden = false;
        document.getElementById("made-wish").hidden = false;
        for (let s = 0; s < 14; s += 1) {
          const w = document.createElement("span");
          w.className = "wish-star";
          w.textContent = "✦";
          w.style.left = `${12 + Math.random() * 76}%`;
          w.style.bottom = `${20 + Math.random() * 20}%`;
          document.body.appendChild(w);
          setTimeout(() => w.remove(), 2600);
        }
      }
    });
    candleWrap.appendChild(b);
  }
  document.getElementById("made-wish").addEventListener("click", () => {
    document.body.classList.remove("night");
    go(7);
  });

  function openGift() {
    document.getElementById("gift").classList.add("open");
    burst(140);
    document.getElementById("finale").hidden = false;
    document.getElementById("gift-btn").hidden = true;
  }
  document.getElementById("gift-hit").addEventListener("click", openGift);
  document.getElementById("gift-btn").addEventListener("click", openGift);
  document.getElementById("again-btn").addEventListener("click", () => {
    document.getElementById("envelope").classList.remove("open");
    document.getElementById("gift").classList.remove("open");
    document.getElementById("finale").hidden = true;
    document.getElementById("gift-btn").hidden = false;
    document.getElementById("letter").classList.remove("open");
    document.body.classList.remove("night");
    [...candleWrap.children].forEach((c) => c.classList.remove("out"));
    go(0);
  });
})();
