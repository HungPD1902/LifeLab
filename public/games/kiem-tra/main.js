(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const QS = window.QUESTIONS, TOPICS = window.TOPICS;
  const LETTERS = ["A", "B", "C", "D"];
  const BEST_KEY = "lifelab_game4_best";
  const DEV = new URLSearchParams(location.search).get("dev") === "result";

  // ---------- state ----------
  let order = [];       // câu hỏi kèm đáp án đã xáo
  let idx = 0;
  let answers = [];     // {q, picked, correct, ok}
  let seconds = 0, timer = null, paused = false, locked = false;
  let soundOn = true;
  let fxTimers = [];
  let selected = new Set(); // đáp án đang chọn (chưa kiểm tra)
  let reviewing = false;    // đang hiện thanh phản hồi (đã chấm câu hiện tại)

  // ---------- helpers ----------
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const fmt = (s) => String(s / 60 | 0).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");

  function show(id) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.toggle("active", s.id === id));
  }

  // ---------- sound (WebAudio, không cần file) ----------
  let ac = null;
  function tone(freqs, dur = 0.12, type = "sine", vol = 0.18) {
    if (!soundOn) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      let t = ac.currentTime;
      freqs.forEach((f) => {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = type; o.frequency.value = f;
        g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur);
        t += dur * 0.8;
      });
    } catch (e) { /* ignore */ }
  }
  const sfx = {
    tap: () => tone([520], 0.06, "triangle", 0.1),
    ok: () => tone([660, 880, 1175], 0.13, "triangle"),
    bad: () => tone([300, 220], 0.18, "square", 0.08),
    win: () => tone([523, 659, 784, 1047, 1319], 0.14, "triangle")
  };

  // ---------- timer ----------
  function startTimer() {
    stopTimer();
    timer = setInterval(() => { if (!paused) { seconds++; $("hud-time").textContent = fmt(seconds); } }, 1000);
  }
  function stopTimer() { clearInterval(timer); timer = null; }

  // ---------- game flow ----------
  function start() {
    order = QS.map((q) => {
      const n = q.multi || 1;
      const opts = shuffle(q.options.map((text, i) => ({ text, correct: i < n, why: i < n ? q.why : (q.wrong || [])[i - n] || q.why })));
      return { ...q, opts };
    });
    idx = 0; answers = []; seconds = 0; paused = false;
    fxTimers.forEach(clearTimeout); fxTimers = []; parts = [];
    resetFeedback();
    $("hud-time").textContent = "00:00";
    $("hud-correct").textContent = "0";
    $("dots").innerHTML = order.map(() => "<i></i>").join("");
    hideAll();
    show("scr-quiz");
    renderQuestion();
    startTimer();
  }

  function renderQuestion() {
    const q = order[idx];
    locked = false; selected = new Set();
    $("btn-check").disabled = true;
    $("qtext").textContent = q.q;
    $("qhint").hidden = !q.multi;
    const card = $("qcard");
    card.classList.remove("enter"); void card.offsetWidth; card.classList.add("enter");
    [...$("dots").children].forEach((d, i) => d.classList.toggle("cur", i === idx));

    const box = $("answers");
    box.innerHTML = "";
    box.classList.toggle("multi", !!q.multi);
    q.opts.forEach((o, i) => {
      const b = document.createElement("button");
      b.className = "ans";
      b.innerHTML = (q.multi ? `<span class="cb"></span>` : "") + `<span class="t"></span><span class="m"></span>`;
      b.querySelector(".t").textContent = o.text;
      b.addEventListener("click", () => select(i));
      box.appendChild(b);
    });
    document.querySelector(".quiz-body").scrollTop = 0;
  }

  // Bước 1: chạm để chọn (có thể đổi ý). Câu tích nhiều ô: chạm lần nữa để bỏ tích.
  function select(i) {
    if (locked || paused) return;
    const q = order[idx];
    if (i >= q.opts.length) return;
    if (q.multi) { if (selected.has(i)) selected.delete(i); else selected.add(i); }
    else selected = new Set([i]);
    sfx.tap();
    [...$("answers").children].forEach((b, k) => b.classList.toggle("sel", selected.has(k)));
    $("btn-check").disabled = selected.size === 0;
  }

  // Bước 2: bấm "Kiểm tra" để chấm
  function check() {
    if (reviewing) return next();         // nút đã đổi thành "Tiếp tục"
    if (locked || paused || !selected.size) return;
    pick([...selected]);
  }

  // Chấm: đúng khi chọn đủ mọi đáp án đúng và không chọn đáp án sai nào
  function pick(picked) {
    if (locked || paused) return;
    locked = true;
    $("btn-check").disabled = true;
    const q = order[idx], btns = [...$("answers").children];
    const correct = q.opts.map((o, k) => (o.correct ? k : -1)).filter((k) => k >= 0);
    const ok = q.opts.every((o, k) => o.correct === picked.includes(k));
    btns.forEach((b, k) => {
      b.disabled = true;
      b.classList.remove("sel");
      if (q.opts[k].correct) { b.classList.add("ok"); b.querySelector(".m").textContent = "✓"; }
      else if (picked.includes(k)) { b.classList.add("bad"); b.querySelector(".m").textContent = "✕"; }
      else b.classList.add("dim");
    });
    answers.push({ q, picked, correct, ok, why: explain(q, picked, ok) });

    const m = document.querySelector(".ask-mascot");
    m.classList.remove("happy", "sad"); void m.offsetWidth; m.classList.add(ok ? "happy" : "sad");
    const dot = $("dots").children[idx];
    dot.classList.remove("cur"); dot.classList.add(ok ? "ok" : "bad");

    if (ok) {
      sfx.ok();
      $("hud-correct").textContent = answers.filter((a) => a.ok).length;
      const st = $("hud-correct").closest(".stat");
      st.classList.remove("bump"); void st.offsetWidth; st.classList.add("bump");
    } else sfx.bad();

    showFeedback(q, ok, explain(q, picked, ok));
  }

  // Lời giải thích: đúng → lời chung; sai → lời của đáp án sai đầu tiên bé chọn
  // (câu tích nhiều ô chỉ thiếu đáp án đúng → lời chung).
  function explain(q, picked, ok) {
    if (ok) return q.why;
    const bad = picked.find((k) => !q.opts[k].correct);
    return bad === undefined ? q.why : q.opts[bad].why;
  }

  // Thanh phản hồi ở đáy màn hình (thay cho popup giải thích)
  function showFeedback(q, ok, why) {
    reviewing = true;
    paused = true; // không tính giờ khi đọc giải thích
    const foot = $("qfoot");
    foot.classList.remove("good", "wrong"); void foot.offsetWidth;
    foot.classList.add(ok ? "good" : "wrong");
    $("fb-ico").textContent = ok ? "✓" : "✕";
    $("fb-title").textContent = ok ? "Chính xác" : "Chưa đúng rồi!";
    $("fb-why").textContent = why;
    $("fb").hidden = false;
    const btn = $("btn-check");
    btn.textContent = idx < order.length - 1 ? "Tiếp tục" : "Xem kết quả";
    btn.disabled = false;
    $("qcard").classList.add("celebrate");
    if (ok) WIN.play($("ask-win")); else SAD.play($("ask-sad"));
  }

  function resetFeedback() {
    reviewing = false;
    $("fb").hidden = true;
    $("qfoot").classList.remove("good", "wrong");
    $("qcard").classList.remove("celebrate");
    $("btn-check").textContent = "Kiểm tra";
    WIN.stop(); SAD.stop();
  }

  function next() {
    sfx.tap();
    resetFeedback();
    paused = false;
    idx++;
    if (idx < order.length) renderQuestion();
    else finish();
  }

  // ---------- anim mascot chúc mừng (video 1280×720 nền xám → xóa nền trên canvas) ----------
  function makeAnim(video, crop) { return {
    v: video, crop,
    keyable: true, raf: 0, cv: null, buf: null,
    play(cv) {
      this.stop();
      this.cv = cv; cv.hidden = false;
      const v = this.v;
      try { v.currentTime = 0; } catch (e) {}
      const p = v.play();
      if (p) p.catch(() => {});
      const loop = () => { this.draw(); if (!v.ended && this.cv) this.raf = requestAnimationFrame(loop); };
      this.raf = requestAnimationFrame(loop);
    },
    stop() {
      cancelAnimationFrame(this.raf); this.raf = 0;
      this.v.pause();
      if (this.cv) this.cv.hidden = true;
      this.cv = null;
    },
    draw() {
      const v = this.v, cv = this.cv;
      if (!cv || v.readyState < 2) return;
      const c = this.crop, g = cv.getContext("2d", { willReadFrequently: true });
      g.clearRect(0, 0, c.w, c.h);
      g.drawImage(v, c.x, c.y, c.w, c.h, 0, 0, c.w, c.h);
      if (!this.keyable) return;
      let im;
      try { im = g.getImageData(0, 0, c.w, c.h); }
      catch (e) { this.keyable = false; cv.classList.add("raw"); return; }   // mở bằng file:// → không đọc được pixel
      const w = c.w, h = c.h, n = w * h, d = im.data, o = (4 * w + 4) * 4;
      const br = d[o], bg = d[o + 1], bb = d[o + 2];
      const LO = 16, HI = 52;
      if (!this.buf || this.buf.n !== n) this.buf = { n, dist: new Uint8Array(n), seen: new Uint8Array(n), stack: new Int32Array(n) };
      const { dist, seen, stack } = this.buf;
      for (let p = 0, i = 0; p < n; p++, i += 4) {
        const t = Math.abs(d[i] - br) + Math.abs(d[i + 1] - bg) + Math.abs(d[i + 2] - bb);
        dist[p] = t > 255 ? 255 : t;
      }
      // xóa nền nối với mép ảnh → giữ nguyên các vùng sáng bên trong mascot
      seen.fill(0);
      let sp = 0;
      const seed = (p) => { if (!seen[p] && dist[p] < HI) { seen[p] = 1; stack[sp++] = p; } };
      for (let x = 0; x < w; x++) { seed(x); seed(n - w + x); }
      for (let y = 0; y < h; y++) { seed(y * w); seed(y * w + w - 1); }
      while (sp) {
        const p = stack[--sp], x = p % w;
        if (dist[p] > LO + 8) continue;
        if (x > 0) seed(p - 1);
        if (x < w - 1) seed(p + 1);
        if (p >= w) seed(p - w);
        if (p < n - w) seed(p + w);
      }
      for (let p = 0, i = 0; p < n; p++, i += 4) {
        if (!seen[p]) continue;
        const t = dist[p];
        if (t <= LO) { d[i + 3] = 0; continue; }
        d[i + 3] = Math.round(255 * Math.min(1, (t - LO) / (HI - LO)));
      }
      g.putImageData(im, 0, 0);
    }
  }; }
  const WIN = makeAnim($("vWin"), { x: 376, y: 96, w: 560, h: 520 });   // mascot chúc mừng + ngôi sao (đo trên cả 3 giây)
  const SAD = makeAnim($("vSad"), { x: 396, y: 144, w: 440, h: 432 });  // mascot buồn khi trả lời sai

  // ---------- result ----------
  function rating(n) {
    // Cùng mức với src/features/gamedoan/rewards.ts của app (10 điểm mỗi câu đúng).
    if (n >= 9) return { stars: 3, label: "XUẤT SẮC", exp: 15 };
    if (n >= 7) return { stars: 2, label: "TỐT", exp: 12 };
    if (n >= 5) return { stars: 1, label: "HOÀN THÀNH", exp: 8 };
    if (n >= 3) return { stars: 0, label: "CẦN CẢI THIỆN", exp: 5 };
    return { stars: 0, label: "CHƯA HOÀN THÀNH", exp: 0 };
  }

  function finish() {
    stopTimer();
    const nOk = answers.filter((a) => a.ok).length;
    const score = nOk * 10;
    const r = rating(nOk);
    let best = +localStorage.getItem(BEST_KEY) || 0;
    const isNewBest = score > best;
    if (isNewBest) { best = score; if (!DEV) localStorage.setItem(BEST_KEY, score); }

    $("res-score").textContent = "0";
    $("res-stars").innerHTML = "<i>⭐</i><i>⭐</i><i>⭐</i>";
    const badge = $("res-badge");
    badge.textContent = r.label; badge.classList.toggle("low", r.stars === 0);
    $("res-best").textContent = (isNewBest && score > 0 ? "🏆 Kỷ lục mới! " : "🏆 Điểm tốt nhất: ") + best + "/100";
    $("rs-ok").textContent = `${nOk}/10`;
    $("rs-bad").textContent = 10 - nOk;
    $("rs-time").textContent = fmt(seconds);
    $("rw-star").textContent = `+${nOk >= 3 ? score : 0} sao`;
    $("rw-exp").textContent = `+${r.exp} mảnh`;

    // Kết quả học tập theo từng nhóm kiến thức: đúng hết nhóm thì tích xanh
    [1, 2, 3].forEach((t) => {
      const grp = answers.filter((a) => a.q.topic === t);
      $("lr-" + t).classList.toggle("on", grp.every((a) => a.ok));
    });
    $("review-text").textContent = nOk === 10 ? "Xem lại toàn bộ kiến thức" : `Xem lại ${10 - nOk} câu chưa đúng`;

    show("scr-result");
    $("res-mascot").hidden = r.stars >= 1;
    if (r.stars >= 1) WIN.play($("res-win")); else WIN.stop();
    // đếm điểm + hiện sao
    const t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / 900);
      $("res-score").textContent = Math.round(score * k);
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    [...$("res-stars").children].forEach((s, i) => {
      if (i < r.stars) fxTimers.push(setTimeout(() => { s.classList.add("on"); tone([700 + i * 180], 0.12, "triangle"); }, 900 + i * 300));
    });
    if (r.stars >= 1) fxTimers.push(setTimeout(() => { sfx.win(); confetti(r.stars * 50); }, 900));
  }

  function openReview() {
    const wrong = answers.filter((a) => !a.ok);
    const list = wrong.length ? wrong : answers;
    $("rv-title").textContent = wrong.length ? "Các câu chưa đúng" : "Mẹo an toàn đã học";
    $("rv-list").innerHTML = "";
    list.forEach((a) => {
      const d = document.createElement("div");
      d.className = "rv";
      const h = document.createElement("h4"); h.textContent = a.q.q; d.appendChild(h);
      if (!a.ok) {
        const p = document.createElement("p");
        p.innerHTML = `Bạn chọn: <span class="y"></span>`;
        p.querySelector(".y").textContent = a.picked.map((k) => a.q.opts[k].text).join("; "); d.appendChild(p);
      }
      const c = document.createElement("p");
      c.innerHTML = `Đáp án đúng: <span class="c"></span>`;
      c.querySelector(".c").textContent = a.correct.map((k) => a.q.opts[k].text).join("; "); d.appendChild(c);
      const w = document.createElement("p"); w.textContent = "💡 " + a.why; d.appendChild(w);
      $("rv-list").appendChild(d);
    });
    $("review").hidden = false;
  }

  // ---------- pause ----------
  function openPause() { paused = true; $("pause").hidden = false; }
  function resume() { $("pause").hidden = true; paused = reviewing; }
  function hideAll() { ["pause", "review"].forEach((id) => ($(id).hidden = true)); }
  function exitGame() {
    stopTimer(); hideAll(); WIN.stop(); SAD.stop(); show("scr-intro");
    // Khi nhúng vào app LifeLab: gửi sự kiện để app đóng game
    try { window.parent !== window && window.parent.postMessage({ type: "game4:exit" }, "*"); } catch (e) {}
  }

  // ---------- confetti nhỏ ----------
  const cv = $("fx"), cx = cv.getContext("2d");
  let parts = [], raf = 0;
  function sizeCanvas() { const r = cv.getBoundingClientRect(); cv.width = r.width * devicePixelRatio; cv.height = r.height * devicePixelRatio; }
  function confetti(n, x, y) {
    sizeCanvas();
    const W = cv.width, H = cv.height, d = devicePixelRatio;
    const cols = ["#FFC531", "#2FB86A", "#4B86EA", "#F0643C", "#8A5BE0"];
    for (let i = 0; i < n; i++) {
      parts.push({
        x: x ?? W / 2, y: y ?? H * 0.3,
        vx: (Math.random() - 0.5) * (x != null ? 9 : 16) * d, vy: (-Math.random() * 10 - 3) * d,
        s: (4 + Math.random() * 5) * d, c: cols[i % cols.length], r: Math.random() * 6, life: 70 + Math.random() * 40
      });
    }
    if (!raf) loop();
  }
  function loop() {
    cx.clearRect(0, 0, cv.width, cv.height);
    parts = parts.filter((p) => p.life-- > 0);
    parts.forEach((p) => {
      p.vy += 0.35 * devicePixelRatio; p.x += p.vx; p.y += p.vy; p.vx *= 0.98; p.r += 0.2;
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillStyle = p.c;
      cx.globalAlpha = Math.min(1, p.life / 30); cx.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * 0.66); cx.restore();
    });
    raf = parts.length ? requestAnimationFrame(loop) : 0;
  }

  // ---------- events ----------
  const actions = {
    start: () => { sfx.tap(); start(); },
    next, check, pause: openPause, resume,
    restart: () => { sfx.tap(); start(); },
    exit: exitGame,
    review: openReview,
    "close-review": () => ($("review").hidden = true)
  };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (b && actions[b.dataset.act]) actions[b.dataset.act]();
  });
  $("sound-on")?.addEventListener("change", (e) => (soundOn = e.target.checked));

  // Bàn phím (máy tính): A–F hoặc 1–6 để chọn, Enter để tiếp tục, Esc để tạm dừng
  document.addEventListener("keydown", (e) => {
    const quiz = $("scr-quiz").classList.contains("active");
    if (!quiz) return;
    if (e.key === "Escape") return $("pause").hidden ? openPause() : resume();
    if (!$("pause").hidden) return;
    if (e.key === "Enter" || (reviewing && e.key === " ")) { e.preventDefault(); return check(); }
    const k = "abcdef123456".indexOf(e.key.toLowerCase());
    if (k >= 0 && !reviewing) select(k % 6);
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && $("scr-quiz").classList.contains("active") && $("pause").hidden) openPause();
  });

  // Xem nhanh màn kết quả khi phát triển: ?dev=result&ok=7
  const qp = new URLSearchParams(location.search);
  if (qp.get("dev") === "result") {
    start();
    const n = Math.max(0, Math.min(10, +qp.get("ok") || 0));
    order.forEach((q, i) => {
      const correct = q.opts.map((o, k) => (o.correct ? k : -1)).filter((k) => k >= 0);
      const wrong = q.opts.findIndex((o) => !o.correct);
      const ok = i < n;
      answers.push({ q, picked: ok ? correct : [wrong], correct, ok });
    });
    seconds = 154; finish();
  }
})();
