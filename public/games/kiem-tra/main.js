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

  // ---------- sound ----------
  // Hiệu ứng tạo bằng WebAudio nên bấm là nghe ngay; nhạc nền là bản của game 1 và 2. Trình duyệt
  // chỉ cho phát tiếng sau lần chạm đầu tiên (wake).
  let ac = null, out = null, unlocked = false, musicOn = false;
  // The levels of the settings popup (../shared/volume.js); effects at 75% is the usual loudness.
  const mix = window.LifeLabVolume?.create("quiz-volume-v1", { music: 0.3, effects: 0.75 });
  const music = new Audio("../gamedoan/assets/audio/boba-date.mp3");
  music.loop = true; music.preload = "none";
  const fxLevel = () => (!soundOn || mix?.muted ? 0 : (mix ? mix.get("effects") : 0.75) / 0.75);
  function syncSound() {
    const level = mix ? mix.get("music") : 0.3;
    if (mix) window.LifeLabVolume.apply(music, level); else music.volume = level;
    if (out) out.gain.value = fxLevel();
    if (musicOn && unlocked && soundOn && !mix?.muted && level > 0 && !document.hidden) {
      if (music.paused) music.play().catch(() => {});
    } else music.pause();
  }
  function setMusic(on) { musicOn = on; syncSound(); }
  function wake() {
    unlocked = true;
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        out = ac.createGain(); out.connect(ac.destination);
      }
      if (ac.state !== "running") ac.resume().catch(() => {});
    } catch (e) { /* ignore */ }
    syncSound();
  }
  for (const t of ["pointerdown", "touchend", "keydown", "click"]) addEventListener(t, wake, { capture: true, passive: true });
  document.addEventListener("visibilitychange", syncSound);
  // Một nốt: từ tần số `f` trượt tới `to`, dài `len` giây, bắt đầu sau `at` giây.
  function note(f, at, len, type = "sine", vol = 0.2, to = f) {
    if (!ac || !out || !fxLevel() || document.hidden) return;
    try {
      const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g).connect(out); o.start(t); o.stop(t + len + 0.02);
    } catch (e) { /* ignore */ }
  }
  const PICK = [523, 587, 659, 784, 880, 988];
  const sfx = {
    tap: () => note(480, 0, 0.09, "sine", 0.26, 880),
    // Chọn đáp án: tiếng "bóp" tròn, mỗi ô từ trên xuống một nốt riêng.
    select: (i) => { const f = PICK[i % PICK.length]; note(f * 0.7, 0, 0.13, "triangle", 0.34, f * 1.15); note(f * 2, 0.05, 0.16, "sine", 0.12); },
    ok: () => { [659, 880, 1319].forEach((f, i) => note(f, i * 0.09, 0.3, "triangle", 0.3)); note(2637, 0.3, 0.4, "sine", 0.07); note(3136, 0.38, 0.45, "sine", 0.05); },
    bad: () => { note(330, 0, 0.2, "triangle", 0.32, 300); note(247, 0.17, 0.34, "triangle", 0.32, 208); },
    star: (i) => note(700 + i * 180, 0, 0.16, "triangle", 0.2),
    win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => note(f, i * 0.11, 0.3, "triangle", 0.26))
  };
  if (mix) {
    mix.onchange = syncSound;
    mix.preview = (k) => { if (k === "effects") sfx.ok(); };
  }

  // ---------- timer ----------
  function startTimer() {
    stopTimer();
    timer = setInterval(() => { if (!paused) { seconds++; $("hud-time").textContent = fmt(seconds); } }, 1000);
  }
  function stopTimer() { clearInterval(timer); timer = null; }

  // ---------- game flow ----------
  // Mỗi câu giữ sẵn một thẻ <img> đã tải. Đổi `src` của một thẻ chung thì trong lúc tải, hình của
  // câu trước vẫn còn hiện dưới câu hỏi mới.
  const pictures = new Map(QS.filter((q) => q.img).map((q) => {
    const im = new Image();
    im.className = "qpic"; im.id = "qpic"; im.alt = q.alt || ""; im.src = "img/cau/" + q.img;
    return [q.img, im];
  }));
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
    setMusic(true);
  }

  function renderQuestion() {
    const q = order[idx];
    locked = false; selected = new Set();
    $("btn-check").disabled = true;
    $("qtext").textContent = q.q;
    $("qhint").hidden = !q.multi;
    if (q.img) $("qpic").replaceWith(pictures.get(q.img));
    $("qpic").hidden = !q.img;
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
    fit();
  }

  // Máy nhỏ hoặc câu dài: thu gọn dần (chữ và ô nhỏ hơn; khi đọc giải thích thì cất hình) để bé
  // thấy đủ 4 đáp án mà không phải cuộn.
  function fit() {
    const body = document.querySelector(".quiz-body");
    const over = () => body.scrollHeight > body.clientHeight + 1;
    body.classList.remove("tight", "nopic");
    body.scrollTop = 0;
    if (over()) body.classList.add("tight");
    if (reviewing && over()) body.classList.add("nopic");
    // Vẫn chưa đủ chỗ thì ít nhất đáp án đúng phải nhìn thấy được.
    if (reviewing && over()) body.querySelector(".ans.ok")?.scrollIntoView({ block: "nearest" });
  }
  addEventListener("resize", () => { if (order.length && idx < order.length) fit(); });

  // Bước 1: chạm để chọn (có thể đổi ý). Câu tích nhiều ô: chạm lần nữa để bỏ tích.
  function select(i) {
    if (locked || paused) return;
    const q = order[idx];
    if (i >= q.opts.length) return;
    if (q.multi) { if (selected.has(i)) selected.delete(i); else selected.add(i); }
    else selected = new Set([i]);
    sfx.select(i);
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
    $(ok ? "ask-win" : "ask-sad").hidden = false;   // mascot đứng yên, chỉ đổi nét mặt
    fit();
  }

  function resetFeedback() {
    reviewing = false;
    $("fb").hidden = true;
    $("qfoot").classList.remove("good", "wrong");
    $("qcard").classList.remove("celebrate");
    $("btn-check").textContent = "Kiểm tra";
    $("ask-win").hidden = $("ask-sad").hidden = true;
  }

  function next() {
    resetFeedback();
    paused = false;
    idx++;
    if (idx < order.length) renderQuestion();
    else finish();
  }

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
    setMusic(false);   // popup kết quả (../shared/end.js) có tiếng riêng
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
    $("res-win").hidden = r.stars < 1;
    // đếm điểm + hiện sao
    const t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / 900);
      $("res-score").textContent = Math.round(score * k);
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    [...$("res-stars").children].forEach((s, i) => {
      if (i < r.stars) fxTimers.push(setTimeout(() => { s.classList.add("on"); sfx.star(i); }, 900 + i * 300));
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
  // Nút cài đặt: chỉ có âm thanh (../shared/pause.js); đồng hồ dừng trong lúc mở.
  function openSettings() {
    if (!mix || !window.LifeLabPause) return;
    paused = true;
    window.LifeLabPause.settings({ mix, rows: [["music", "Nhạc nền"], ["effects", "Hiệu ứng"]], resume });
  }
  function resume() { $("pause").hidden = true; paused = reviewing; }
  function hideAll() { ["pause", "review"].forEach((id) => ($(id).hidden = true)); }
  function exitGame() {
    stopTimer(); setMusic(false); hideAll(); show("scr-intro");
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
    start,
    next, check, pause: openPause, settings: openSettings, resume,
    restart: start,
    exit: exitGame,
    review: openReview,
    "close-review": () => ($("review").hidden = true)
  };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (b && actions[b.dataset.act]) actions[b.dataset.act]();
  });
  // Mọi nút đều có tiếng bấm; đáp án và "Kiểm tra" có tiếng riêng (chọn, đúng, sai).
  document.addEventListener("click", (e) => {
    const b = e.target.closest?.("button");
    if (b && e.isTrusted && !b.classList.contains("ans") && !(b.id === "btn-check" && !reviewing)) sfx.tap();
  }, true);
  $("sound-on")?.addEventListener("change", (e) => { soundOn = e.target.checked; syncSound(); });

  // Bàn phím (máy tính): A–F hoặc 1–6 để chọn, Enter để tiếp tục, Esc để tạm dừng
  document.addEventListener("keydown", (e) => {
    const quiz = $("scr-quiz").classList.contains("active");
    if (!quiz || window.LifeLabPause?.isOpen) return;
    if (e.key === "Escape") return $("pause").hidden ? openPause() : resume();
    if (!$("pause").hidden) return;
    if (e.key === "Enter" || (reviewing && e.key === " ")) { e.preventDefault(); return check(); }
    const k = "abcdef123456".indexOf(e.key.toLowerCase());
    if (k >= 0 && !reviewing) select(k % 6);
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && $("scr-quiz").classList.contains("active") && $("pause").hidden && !window.LifeLabPause?.isOpen) openPause();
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
