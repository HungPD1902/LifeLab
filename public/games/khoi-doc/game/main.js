/* =========================================================
   Thoát hiểm khỏi khói độc — game flow (Section 1)
   Pop up bắt đầu → Intro → Pop giới thiệu mascot →
   [Choice → video đúng/sai → mascot reaction → pop up giải thích] × 5 → Outro → Kết quả
   ========================================================= */
(() => {
'use strict';

const W = 1688, H = 780, U = 2;            // stage size; 1 SVG unit (844-wide design) = 2px
const LETTERS = ['A', 'B', 'C'];
const INTRO = 'video/intro.mp4';
const OUTRO = 'video/outro.mp4';
// Scene starts in the opening film (seconds): a tap on the film jumps to the next scene, the
// last one to the end, so the story can be read faster.
// (+ one frame at 24 fps: the encoded film starts one frame late.)
const CUTS = { [INTRO]: [4.5, 10.3, 12.3, 15.5, 17.9, 20.7, 23.5, 25.5, 28.5].map(t => t + 1 / 24) };
const SITS = [
  { lead: INTRO, ok: 'B', v: { A: 'video/th1-a.mp4', B: 'video/th1-b.mp4', C: 'video/th1-c.mp4' } },
  { lead: 'video/lead-1.mp4', ok: 'A', v: { A: 'video/th2-a.mp4', B: 'video/th2-b.mp4', C: 'video/th2-c.mp4' } },
  { lead: 'video/lead-2.mp4', ok: 'B', v: { A: 'video/th3-a.mp4', B: 'video/th3-b.mp4', C: 'video/th3-c.mp4' } },
  { lead: 'video/lead-3.mp4', ok: 'A', v: { A: 'video/th4-a.mp4', B: 'video/th4-c.mp4', C: 'video/th4-b.mp4' } },
  { lead: 'video/lead-4.mp4', ok: 'B', v: { A: 'video/th5-a.mp4', B: 'video/th5-b.mp4', C: 'video/th5-c.mp4' } },
];
const LESSONS = [
  'Giữ cửa đóng khi lối bên ngoài có khói nguy hiểm.',
  'Gọi 114, báo rõ địa chỉ và vị trí mắc kẹt.',
  'Chặn khói lọt qua khe cửa bằng khăn ẩm có sẵn.',
  'Cúi thấp người khi di chuyển theo lối còn đi được.',
  'Đóng cửa phía sau, báo vị trí và ra hiệu từ phía trong lan can.',
];
const LESSON_SHORT = [
  'Giữ cửa đóng khi ngoài có khói',
  'Gọi 114, báo rõ địa chỉ',
  'Chặn khe cửa bằng khăn ẩm',
  'Cúi thấp người khi di chuyển',
  'Đóng cửa, ra hiệu trong lan can',
];
const LESSON_COL = ['#47A5ED', '#36CF86', '#5DB4F0', '#FFB23E', '#FF6B4A'];
const LESSON_ICON = [
  '<svg viewBox="0 0 24 24"><rect x="5" y="2.5" width="14" height="19" rx="2" fill="#fff"/><circle cx="15.5" cy="12.5" r="1.6" fill="currentColor"/></svg>',
  '<svg viewBox="0 0 24 24"><path d="M6.6 2.8l2.8-.6 1.8 4.6-2.1 1.5a11 11 0 0 0 6.6 6.6l1.5-2.1 4.6 1.8-.6 2.8c-.3 1.3-1.5 2.1-2.8 1.9C10.6 18.4 5.6 13.4 4.7 5.6c-.2-1.3.6-2.5 1.9-2.8z" fill="#fff"/></svg>',
  '<svg viewBox="0 0 24 24"><path d="M12 2.5S5.5 10 5.5 14.5a6.5 6.5 0 0 0 13 0C18.5 10 12 2.5 12 2.5z" fill="#fff"/><path d="M9 15a3 3 0 0 0 3 3" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
  '<svg viewBox="0 0 24 24"><path d="M6 5l6 6 6-6M6 12l6 6 6-6" stroke="#fff" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  '<svg viewBox="0 0 24 24"><path d="M5 2.5v19" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><path d="M6 3.5c4-2 7 2 13 0v9c-6 2-9-2-13 0z" fill="#fff"/></svg>',
];
// Choice popup (Figma "TH1–TH5", 1410:4745/4574/4725/4594/4616): the question and, per answer, its
// picture (lifelab/choices/<situation><a|b|c>.webp) and text. 222 × 210 cards, 24 apart from
// (65, 30). The HUD is away while the child chooses.
const CARD_W = 444, CARD_H = 420, CARD_X = 130, CARD_STEP = 492, CARD_TOP = 60;
const CHOICES = [
  ['Có khói lọt qua khe cửa rồi! Nam nên làm gì bây giờ nhỉ?', 'Mở hé cửa kiểm tra<br>hành lang', 'Giữ cửa đóng,<br>lùi ra xa và gọi 114', 'Lấy bình cứu hỏa<br>dập khói'],
  ['Không ổn rồi! Khói vẫn đang lọt qua khe cửa nhiều quá, Nam nên làm gì bây giờ?', 'Dùng khăn hoặc vải ẩm<br>bịt kín khe cửa', 'Lấy đồ chơi yêu thích<br>bỏ vào balo mang đi', 'Chui xuống gầm bàn<br>trốn và đợi người đến'],
  ['Đường tới ban công vẫn còn đi được. Nam nên di chuyển thế nào?', 'Đứng thẳng và chạy<br>nhanh tới ban công', 'Cúi thấp người theo lối<br>an toàn tới ban công', 'Bật quạt để xua bớt<br>khói trong phòng'],
  ['Khói đang theo qua cửa ra ban công! Nam nên làm gì bây giờ?', 'Đóng cửa kính chặn<br>khói tràn ra ban công', 'Leo qua lan can<br>tìm đường xuống dưới', 'Mở rộng cửa để khói<br>trong nhà bay ra'],
  ['Sau khi báo vị trí qua 114, Nam nên ra hiệu bằng cách nào?', 'Trốn vào góc tường<br>ngồi chờ người tới', 'Vẫy khăn sáng màu<br>và hô to', 'Thả đồ vật xuống dưới<br>để gây chú ý'],
];
const choiceArt = (i, letter) => `lifelab/choices/${i + 1}${letter.toLowerCase()}.webp`;
const TRIM ={ [INTRO]: 1.15 };            // seconds of black tail to cut from a video
const A = window.ASSETS;

/* ---------------------------------------------------- helpers */
const $ = (s, r = document) => r.querySelector(s);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const raf = () => new Promise(r => requestAnimationFrame(() => r()));
const stage = $('#stage'), ui = $('#ui'), media = $('#media'), dim = $('#dim');
const vA = $('#vA'), vB = $('#vB'), backdrop = $('#backdrop'), skipBtn = $('#skip');
const ICON = {
  next: '<svg viewBox="0 0 24 24"><path d="M5 12h12M12 6l6 6-6 6" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>',
  retry: '<svg viewBox="0 0 24 24"><path d="M4.5 12a7.5 7.5 0 1 0 2.6-5.7" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" fill="none"/><path d="M4 3.5v4.8h4.8" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M7 4.8v14.4L19 12z" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
  x: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#FF5A4A"/><path d="M8 8l8 8M16 8l-8 8" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/></svg>',
  flame: '<svg viewBox="0 0 24 24"><path d="M12 2c1 3.5 5 5.6 5 10.5A5 5 0 0 1 7 12.5c0-2 1-3.4 2-4.4.2 1.6 1 2.6 2 2.9C10.7 8 11.2 4.8 12 2z" fill="#FF6B4A"/><path d="M12 12.5c.6 1.6 2.2 2.3 2.2 4.2a2.2 2.2 0 0 1-4.4 0c0-1.3.9-2 2.2-4.2z" fill="#FFD45C"/></svg>',
  clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2.6" fill="none"/><path d="M12 7v5l3 2" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" fill="none"/></svg>',
  cards: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="7" height="14" rx="2" fill="currentColor"/><rect x="14" y="5" width="7" height="14" rx="2" fill="currentColor" opacity=".6"/></svg>',
  kid: '<svg viewBox="0 0 24 24"><circle cx="12" cy="7" r="4" fill="currentColor"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z" fill="currentColor"/></svg>',
  bulb: '<svg viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z" fill="#FFC21A"/><rect x="8.5" y="18" width="7" height="2.2" rx="1" fill="#8A6A00"/><rect x="9.5" y="21" width="5" height="1.6" rx=".8" fill="#8A6A00"/><path d="M10 9.5l2 2 2-2" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>',
};
const STAR = (fill, stroke) => `<svg class="st" viewBox="0 0 64 64"><path d="M32 4l8.6 17.6 19.4 2.8-14 13.6 3.3 19.3L32 48.2 14.7 57.3 18 38 4 24.4l19.4-2.8z" fill="${fill}" stroke="${stroke}" stroke-width="4"/><path d="M24 22l8-14 5 10" stroke="#fff" stroke-opacity=".55" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;

function layerEl(L, cls = '') {
  const d = document.createElement('div');
  d.className = 'layer ' + cls;
  d.style.cssText = `left:${L.x * U}px;top:${L.y * U}px;width:${L.w * U}px;height:${L.h * U}px`;
  d.innerHTML = L.svg;
  return d;
}
function makeScreen(cls) {
  const s = document.createElement('div');
  s.className = 'scr ' + cls;
  ui.appendChild(s);
  return s;
}
function clearUI() {
  for (const s of [...ui.children]) {
    if (s.classList.contains('out')) continue;
    s.classList.add('out');
    setTimeout(() => s.remove(), 340);
  }
}
function setDim(on, heavy = false) {
  dim.classList.toggle('on', on);
  dim.classList.toggle('heavy', heavy);
  media.classList.toggle('soft', on);
}

/* ---------------------------------------------------- stage scaling */
function fit() {
  const s = Math.min(innerWidth / W, innerHeight / H);
  stage.style.transform = `translate(${-W * s / 2}px,${-H * s / 2}px) scale(${s})`;
}
addEventListener('resize', fit);
addEventListener('orientationchange', () => setTimeout(fit, 250));
fit();

/* ---------------------------------------------------- input routing */
let keyHandler = null;
addEventListener('keydown', e => {
  if (e.repeat) return;
  if (e.key === 'Escape' && !HUD.paused && HUD.root.classList.contains('show')) { HUD.pause(); return; }   // Esc = pause menu
  if (keyHandler) keyHandler(e);
});
const isTouch = matchMedia('(pointer:coarse)').matches;

function wireButton(btn) {
  btn.addEventListener('pointerenter', e => { btn.classList.add('hot'); if (e.pointerType === 'mouse') SFX.play('tick'); });
  btn.addEventListener('pointerleave', () => btn.classList.remove('hot', 'press'));
  btn.addEventListener('pointerdown', () => btn.classList.add('press'));
  btn.addEventListener('pointerup', () => btn.classList.remove('press'));
}
/** resolves when the button is pressed (or Enter/Space, or a tap anywhere on the screen after `anywhereAfter` ms) */
function waitTap(btn, scr, anywhereAfter = 0, before) {
  return new Promise(res => {
    let done = false;
    const go = () => {
      if (done) return; done = true;
      keyHandler = null;
      if (before) before();
      SFX.play('tap');
      res();
    };
    wireButton(btn);
    btn.addEventListener('click', e => { e.stopPropagation(); go(); });
    keyHandler = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } };
    if (anywhereAfter && scr) setTimeout(() => scr.addEventListener('click', go), anywhereAfter);
  });
}

/* ---------------------------------------------------- sound (synthesised, no files) */
const SFX = {
  ctx: null, out: null, noise: null,
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    this.ctx = new C();
    this.out = this.ctx.createGain();
    this.out.gain.value = MUTE ? 0 : 0.3 * VOL.fx;
    this.out.connect(this.ctx.destination);
    const b = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.6, this.ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.noise = b;
  },
  tone(f, t, dur, type = 'sine', vol = 0.5, f2) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.out);
    o.start(t); o.stop(t + dur + 0.03);
  },
  whoosh(t, dur = 0.35, vol = 0.25) {
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; f.type = 'bandpass'; f.Q.value = 1.2;
    f.frequency.setValueAtTime(500, t); f.frequency.exponentialRampToValueAtTime(2600, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.out); s.start(t); s.stop(t + dur + 0.05);
  },
  /** A small cartoon voice: a buzzing tone shaped by two mouth resonances. `path`: [s, Hz] points. */
  voice(t, path, vol, f1, f2, wobble = 0) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(), dur = path[path.length - 1][0];
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(path[0][1], t);
    for (const [at, f] of path.slice(1)) o.frequency.exponentialRampToValueAtTime(f, t + at);
    if (wobble) {
      const l = c.createOscillator(), lg = c.createGain();
      l.frequency.value = 9; lg.gain.value = wobble;
      l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dur);
    }
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.04);
    g.gain.setValueAtTime(vol, t + dur * 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    for (const [f, k] of [[f1, 1], [f2, 0.45]]) {
      const b = c.createBiquadFilter(), m = c.createGain();
      b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 5; m.gain.value = k;
      o.connect(b); b.connect(m); m.connect(g);
    }
    g.connect(this.out);
    o.start(t); o.stop(t + dur + 0.03);
  },
  play(name, n = 0) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + 0.005;
    switch (name) {
      case 'tick': this.tone(1500, t, 0.045, 'sine', 0.08); break;
      case 'tap': this.tone(480, t, 0.1, 'sine', 0.4, 900); break;
      case 'pick': this.tone(660, t, 0.08, 'triangle', 0.35, 990); this.tone(990, t + 0.07, 0.12, 'triangle', 0.3, 1320); break;
      case 'nope': this.tone(220, t, 0.12, 'square', 0.06, 180); break;
      case 'good':
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, t + i * 0.085, 0.38, 'triangle', 0.42));
        this.tone(2093, t + 0.34, 0.5, 'sine', 0.1); this.tone(2637, t + 0.42, 0.45, 'sine', 0.07);
        break;
      case 'bad':
        this.tone(392, t, 0.2, 'triangle', 0.4, 370); this.tone(330, t + 0.2, 0.22, 'triangle', 0.38, 311);
        this.tone(262, t + 0.42, 0.45, 'triangle', 0.36, 233);
        break;
      case 'whoosh': this.whoosh(t); break;
      // the mascot's reactions (MV.cues): right answer …
      case 'crouch': this.tone(420, t, 0.42, 'sine', 0.3, 170); break;
      case 'jump': this.tone(260, t, 0.3, 'triangle', 0.42, 1250); this.whoosh(t, 0.3, 0.2); break;
      case 'cheer': this.voice(t, [[0, 520], [0.12, 880], [0.42, 760]], 1.1, 900, 2300); break;
      case 'stars':
        this.tone(300, t, 0.12, 'sine', 0.5, 900);
        [1046.5, 1318.5, 1568, 2093, 2637].forEach((f, i) => this.tone(f, t + 0.04 + i * 0.06, 0.42, 'triangle', 0.24));
        break;
      case 'land': this.tone(210, t, 0.16, 'sine', 0.6, 85); this.tone(520, t + 0.06, 0.12, 'sine', 0.2, 760); break;
      case 'giggle':
        [0, 0.13, 0.26].forEach((at, i) => this.voice(t + at, [[0, 700 + i * 60], [0.1, 560 + i * 60]], 0.8, 1000, 2500));
        [523.25, 659.25, 783.99, 1046.5].forEach(f => this.tone(f, t + 0.42, 0.7, 'triangle', 0.16));
        break;
      // … and wrong: a worried "uh-oh", sinking down, then crying
      case 'uhoh': this.voice(t, [[0, 420], [0.18, 400]], 1, 600, 1100); this.voice(t + 0.26, [[0, 330], [0.34, 280]], 1, 480, 900); break;
      case 'slump': this.tone(440, t, 0.45, 'triangle', 0.36, 150); break;
      case 'sob': this.voice(t, [[0, 480], [0.1, 640], [0.42, 380]], 1.1, 420, 950, 22); break;
      case 'sob2': this.voice(t, [[0, 440], [0.1, 580], [0.44, 330]], 1, 420, 950, 22); break;
      case 'drip': this.tone(1500, t, 0.09, 'sine', 0.16, 700); this.tone(900, t + 0.07, 0.1, 'sine', 0.13, 1700); break;
      case 'sniff': this.whoosh(t, 0.13, 0.22); this.whoosh(t + 0.17, 0.16, 0.26); break;
      case 'pop': this.tone(260, t, 0.14, 'sine', 0.35, 720); break;
      case 'star': this.tone(880 * Math.pow(1.26, n), t, 0.3, 'triangle', 0.35); this.tone(1760 * Math.pow(1.26, n), t + 0.05, 0.4, 'sine', 0.12); break;
      case 'fanfare':
        [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5].forEach((f, i) => this.tone(f, t + [0, .12, .24, .36, .56, .68][i], i > 3 ? 0.5 : 0.2, 'triangle', 0.38));
        break;
    }
  },
};

/* ---------------------------------------------------- confetti */
const FX = {
  c: $('#fx').getContext('2d'), parts: [], on: false,
  colors: ['#FFD45C', '#47A5ED', '#FF6B4A', '#36CF86', '#FFFFFF', '#B98BFF', '#FF9CC8'],
  burst(x, y, n = 80, power = 1) {
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.3, v = (9 + Math.random() * 15) * power;
      this.parts.push(this.mk(x, y, Math.cos(a) * v, Math.sin(a) * v));
    }
    this.run();
  },
  rain(n = 120) {
    for (let i = 0; i < n; i++) this.parts.push(this.mk(Math.random() * W, -20 - Math.random() * 400, (Math.random() - 0.5) * 3, 2 + Math.random() * 3));
    this.run();
  },
  mk(x, y, vx, vy) {
    return { x, y, vx, vy, w: 10 + Math.random() * 12, h: 6 + Math.random() * 8, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.35,
      c: this.colors[(Math.random() * this.colors.length) | 0], life: 0, max: 150 + Math.random() * 90, round: Math.random() < 0.3 };
  },
  run() {
    if (this.on) return;
    this.on = true;
    const step = () => {
      const c = this.c;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, W, H);
      this.parts = this.parts.filter(p => p.life < p.max && p.y < H + 40);
      for (const p of this.parts) {
        p.life++; p.vy += 0.38; p.vx *= 0.985; p.vy *= 0.985; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        const a = Math.min(1, (p.max - p.life) / 30);
        c.globalAlpha = a;
        c.setTransform(Math.cos(p.r), Math.sin(p.r), -Math.sin(p.r) * Math.abs(Math.cos(p.life * 0.12)), Math.cos(p.r) * Math.abs(Math.cos(p.life * 0.12)), p.x, p.y);
        c.fillStyle = p.c;
        if (p.round) { c.beginPath(); c.arc(0, 0, p.h * 0.7, 0, 7); c.fill(); } else c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }
      c.globalAlpha = 1;
      if (this.parts.length) requestAnimationFrame(step);
      else { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); this.on = false; }
    };
    requestAnimationFrame(step);
  },
};

/* ---------------------------------------------------- video (double buffered) */
const seen = new Set();
let zc = 1;
const V = {
  els: [vA, vB], cur: null, resume: false,
  free() { return this.els.find(e => e !== this.cur); },
  prep(src) {
    let el = this.els.find(e => e.dataset.src === src && e !== this.cur);
    if (el) return el;
    el = this.free();
    el.dataset.src = src;
    el.src = encodeURI(src);
    el.preload = 'auto';
    try { el.load(); } catch (e) { /* ignore */ }
    return el;
  },
  async play(src) {
    const el = this.prep(src);
    const prev = this.cur;
    this.cur = el;
    el.muted = MUTE;
    try { if (el.readyState > 0) el.currentTime = 0; } catch (e) { /* ignore */ }
    el.style.zIndex = ++zc;
    const trim = TRIM[src] || 0.15;      // a few exports end on a black frame
    const ended = new Promise(res => {
      let fin = false;
      const done = () => {
        if (fin) return; fin = true;
        el.onended = el.onerror = el.ontimeupdate = null;
        const safe = el.duration - trim - 0.08;
        if (trim && isFinite(safe) && el.currentTime > safe) {
          // landed inside the black tail (late callback / skip): step back to a good frame
          el.pause();
          el.addEventListener('seeked', () => res(el), { once: true });
          setTimeout(() => res(el), 900);
          el.currentTime = safe;
        } else res(el);
      };
      el.onended = done;
      el.onerror = done;
      if (trim) {
        const check = () => {
          if (fin) return false;
          if (isFinite(el.duration) && el.currentTime >= el.duration - trim) { el.pause(); done(); return false; }
          return true;
        };
        const vfc = el.requestVideoFrameCallback ? f => el.requestVideoFrameCallback(f) : f => requestAnimationFrame(f);
        const watch = () => { if (check()) vfc(watch); };
        vfc(watch);
        el.ontimeupdate = check;
      }
    });
    try { await el.play(); }
    catch (e) {
      if (e && e.name === 'NotAllowedError') await tapToPlay(el);
      else if (el.error) return el;            // broken file: never block the story
      else { try { await el.play(); } catch (e2) { await tapToPlay(el); } }
    }
    el.classList.add('on');
    backdrop.classList.remove('on');
    setTimeout(() => {
      if (prev && prev !== this.cur) { prev.classList.remove('on'); prev.pause(); }
    }, 420);
    if (seen.has(src)) setTimeout(() => { if (this.cur === el && !el.ended) skipBtn.classList.add('show'); }, 700);
    await ended;
    skipBtn.classList.remove('show');
    seen.add(src);
    return el;
  },
};
skipBtn.addEventListener('click', e => {
  e.stopPropagation();
  const el = V.cur;
  if (el && isFinite(el.duration)) el.currentTime = Math.max(0, el.duration - (TRIM[el.dataset.src] || 0.15) - 0.06);
  skipBtn.classList.remove('show');
});
// Tap the opening film: on to its next scene ("Chạm để xem tiếp" shows while it plays).
const cutHint = document.createElement('div');
cutHint.className = 'cut-hint';
cutHint.textContent = 'Chạm để xem tiếp ›';
$('#stage').append(cutHint);
setInterval(() => {
  const el = V.cur;
  cutHint.classList.toggle('show', !!(el && CUTS[el.dataset.src] && !el.paused && !el.ended && !HUD.paused));
}, 250);
document.addEventListener('click', e => {
  const el = V.cur, cuts = el && CUTS[el.dataset.src];
  if (!cuts || el.paused || el.ended || HUD.paused || e.target.closest('button, .scr:not(.out)')) return;
  const next = cuts.find(t => t > el.currentTime + 0.3);
  el.currentTime = next ?? Math.max(0, el.duration - (TRIM[el.dataset.src] || 0.15) - 0.06);
  SFX.play('tap');
});
function tapToPlay(el) {
  const ov = $('#tapplay');
  ov.hidden = false;
  return new Promise(res => {
    ov.onclick = () => {
      ov.hidden = true; ov.onclick = null;
      el.play().catch(() => {});
      res();
    };
  });
}
document.addEventListener('visibilitychange', () => {
  const el = V.cur;
  if (!el) return;
  if (document.hidden) { if (!el.paused && !el.ended) { el.pause(); V.resume = true; } }
  else if (V.resume && !HUD.paused) { V.resume = false; el.play().catch(() => tapToPlay(el)); }
});
/* ---------------------------------------------------- mascot reaction videos
   1280x720 clips on a flat light-grey background: the background is keyed out
   on a canvas every frame so the mascot floats over the scene. */
const MV = {
  el: { good: $('#vMh'), bad: $('#vMs') },
  crop: { x: 340, y: 80, w: 600, h: 560 },   // area of the clip the mascot moves in
  keyable: true,
  unlock() {                                  // call inside a user gesture
    for (const v of Object.values(this.el)) {
      v.muted = false;
      const p = v.play();
      if (p) p.catch(() => {});
      v.pause();
    }
  },
  hasAudio(v) {
    if (typeof v.mozHasAudio === 'boolean') return v.mozHasAudio;
    if (v.audioTracks) return v.audioTracks.length > 0;
    return (v.webkitAudioDecodedByteCount || 0) > 0;
  },
  draw(v, g) {
    const c = this.crop;
    g.clearRect(0, 0, c.w, c.h);
    g.drawImage(v, c.x, c.y, c.w, c.h, 0, 0, c.w, c.h);
    if (!this.keyable) return;
    let im;
    try { im = g.getImageData(0, 0, c.w, c.h); }
    catch (e) { this.keyable = false; g.canvas.classList.add('raw'); return; }   // file:// → no pixel access
    const w = c.w, h = c.h, n = w * h, d = im.data, o = (4 * w + 4) * 4;
    const br = d[o], bg = d[o + 1], bb = d[o + 2];   // background colour sampled near the corner
    const LO = 16, HI = 52;   // colour distance: surely background / surely not
    if (!this.buf || this.buf.n !== n) this.buf = { n, dist: new Uint8Array(n), seen: new Uint8Array(n), stack: new Int32Array(n), part: new Uint8Array(n) };
    const { dist, seen, stack, part } = this.buf;
    for (let p = 0, i = 0; p < n; p++, i += 4) {
      const v = Math.abs(d[i] - br) + Math.abs(d[i + 1] - bg) + Math.abs(d[i + 2] - bb);
      dist[p] = v > 255 ? 255 : v;
    }
    // flood fill from the edges: only background connected to the border is removed,
    // so light areas inside the mascot (face, highlights) stay solid
    seen.fill(0);
    let sp = 0;
    const seed = p => { if (!seen[p] && dist[p] < HI) { seen[p] = 1; stack[sp++] = p; } };
    for (let x = 0; x < w; x++) { seed(x); seed(n - w + x); }
    for (let y = 0; y < h; y++) { seed(y * w); seed(y * w + w - 1); }
    const spread = () => { while (sp) {
      const p = stack[--sp], x = p % w;
      if (dist[p] > LO + 8) continue;           // soft edge: keep but do not spread further
      if (x > 0) seed(p - 1);
      if (x < w - 1) seed(p + 1);
      if (p >= w) seed(p - w);
      if (p < n - w) seed(p + w);
    } };
    spread();
    // small gaps closed in by the mascot (between shield and foot) are background as well
    for (let p = 2 * w; p < n - 2 * w; p++) {
      if (!seen[p] && dist[p] <= 10 && dist[p - 2] <= 12 && dist[p + 2] <= 12 && dist[p - 2 * w] <= 12 && dist[p + 2 * w] <= 12) seed(p);
    }
    spread();
    // part: 0 background, 1 stars and sparks, 2 the mascot, 3 and up its edge, counted inwards.
    // The mascot is what hangs together with its middle without crossing pale pixels that lead
    // outside (a star's glow may touch it), and then the RIM pixels around that.
    const PALE = 110, RIM = 3;
    for (let p = 0; p < n; p++) {
      part[p] = seen[p] && dist[p] <= LO ? 0 : 1;
      if (seen[p]) stack[sp++] = p;
    }
    while (sp) {
      const p = stack[--sp], x = p % w;
      if (x > 0 && !seen[p - 1] && dist[p - 1] < PALE) { seen[p - 1] = 1; stack[sp++] = p - 1; }
      if (x < w - 1 && !seen[p + 1] && dist[p + 1] < PALE) { seen[p + 1] = 1; stack[sp++] = p + 1; }
      if (p >= w && !seen[p - w] && dist[p - w] < PALE) { seen[p - w] = 1; stack[sp++] = p - w; }
      if (p < n - w && !seen[p + w] && dist[p + w] < PALE) { seen[p + w] = 1; stack[sp++] = p + w; }
    }
    const mid = 330 * w + 300;                  // always inside the mascot
    if (part[mid]) { part[mid] = 2; stack[sp++] = mid; }
    while (sp) {
      const p = stack[--sp];
      if (part[p - 1] === 1 && !seen[p - 1]) { part[p - 1] = 2; stack[sp++] = p - 1; }
      if (part[p + 1] === 1 && !seen[p + 1]) { part[p + 1] = 2; stack[sp++] = p + 1; }
      if (part[p - w] === 1 && !seen[p - w]) { part[p - w] = 2; stack[sp++] = p - w; }
      if (part[p + w] === 1 && !seen[p + w]) { part[p + w] = 2; stack[sp++] = p + w; }
    }
    for (let k = 0, a = 0; k < RIM; k++) {
      const end = sp;
      if (k === 0) {
        for (let p = w + 1; p < n - w - 1; p++) {
          if (part[p] === 1 && (part[p - 1] === 2 || part[p + 1] === 2 || part[p - w] === 2 || part[p + w] === 2)) stack[sp++] = p;
        }
      } else {
        for (; a < end; a++) for (const q of [stack[a] - 1, stack[a] + 1, stack[a] - w, stack[a] + w]) if (part[q] === 1) { part[q] = 2; stack[sp++] = q; }
      }
      if (k === 0) for (let j = 0; j < sp; j++) part[stack[j]] = 2;
    }
    sp = 0;
    // The clip's edge is blended with its light background, a pale rim over the dark scene. So the
    // outer EDGE pixels take the colour just inside them, and only as much of it as they hold.
    const EDGE = 4, from = [0];
    for (let k = 0; k < EDGE; k++) {
      const end = sp;
      if (k === 0) {
        for (let p = w + 1; p < n - w - 1; p++) {
          if (part[p] === 2 && (part[p - 1] < 2 || part[p + 1] < 2 || part[p - w] < 2 || part[p + w] < 2)) stack[sp++] = p;
        }
      } else {
        for (let j = from[k - 1]; j < end; j++) {
          const p = stack[j];
          for (const q of [p - 1, p + 1, p - w, p + w]) if (part[q] === 2) { part[q] = 3 + k; stack[sp++] = q; }
        }
      }
      if (k === 0) for (let j = 0; j < sp; j++) part[stack[j]] = 3;
      from.push(sp);
    }
    const near = [-1, 1, -w, w, -w - 1, -w + 1, w - 1, w + 1];
    for (let k = EDGE - 1; k >= 0; k--) {
      const inner = k === EDGE - 1 ? 2 : 4 + k;
      for (let j = from[k]; j < from[k + 1]; j++) {
        const p = stack[j], i = p * 4;
        let r = 0, gr = 0, b = 0, m = 0;
        for (const o2 of near) if (part[p + o2] === inner) { const q = (p + o2) * 4; r += d[q]; gr += d[q + 1]; b += d[q + 2]; m++; }
        if (!m) { part[p] = 1; continue; }       // a thin tip: treated like a spark below
        r /= m; gr /= m; b /= m;
        const x = r - br, y = gr - bg, z = b - bb;
        const a = ((d[i] - br) * x + (d[i + 1] - bg) * y + (d[i + 2] - bb) * z) / (x * x + y * y + z * z + 1);
        d[i] = r; d[i + 1] = gr; d[i + 2] = b;
        d[i + 3] = Math.max(0, Math.min(1, (a - 0.12) / 0.76)) * 255;
      }
    }
    for (let p = 0, i = 0; p < n; p++, i += 4) {
      if (part[p] > 1) continue;
      if (!part[p]) { d[i + 3] = 0; continue; }
      // stars glow over the light background: take that light out and keep their colour, bright
      const a = Math.max((br - d[i]) / br, (bg - d[i + 1]) / bg, (bb - d[i + 2]) / bb, 0.004);
      const r = d[i] - br * (1 - a), y = d[i + 1] - bg * (1 - a), z = d[i + 2] - bb * (1 - a);
      const top = 250 / Math.max(r, y, z, 1);
      d[i] = r * top; d[i + 1] = y * top; d[i + 2] = z * top;
      d[i + 3] = Math.max(0, Math.min(1, (a - 0.1) * 1.6)) * 255;
    }
    g.putImageData(im, 0, 0);
  },
  async play(kind, cv) {
    const v = this.el[kind];
    const g = cv.getContext('2d', { willReadFrequently: true });
    try { v.currentTime = 0; } catch (e) { /* ignore */ }
    v.muted = MUTE;
    let ok = true;
    try { await v.play(); }
    catch (e) { v.muted = true; try { await v.play(); } catch (e2) { ok = false; } }
    if (!ok) { SFX.play(kind); await sleep(1500); return; }
    // the clip's own sound is used; fall back to a jingle only if the file has no audio track
    setTimeout(() => { if (v.muted || !this.hasAudio(v)) SFX.play(kind); }, 220);
    let fin = false;
    const sched = v.requestVideoFrameCallback ? f => v.requestVideoFrameCallback(f) : f => requestAnimationFrame(f);
    const step = () => { if (fin) return; this.draw(v, g); sched(step); };
    this.draw(v, g);
    sched(step);
    await new Promise(res => {
      const end = () => { v.onended = null; res(); };
      v.onended = end;
      const fb = () => { if (HUD.paused) setTimeout(fb, 500); else end(); };
      setTimeout(fb, ((isFinite(v.duration) ? v.duration : 3) + 1.5) * 1000);
    });
    fin = true;
    this.draw(v, g);
    v.pause();
  },
  /** What the mascot does in each clip, by the clip's own time (s): the sounds of SFX.play. */
  cues: {
    good: [[0.05, 'crouch'], [0.58, 'jump'], [0.74, 'cheer'], [1.02, 'stars'], [1.5, 'land'], [1.72, 'giggle']],
    bad: [[0.12, 'uhoh'], [1.0, 'slump'], [1.5, 'sob'], [1.86, 'drip'], [2.14, 'sob2'], [2.5, 'drip'], [2.74, 'sniff']],
  },
  /** Plays the clip over and over on `cv` until the returned function is called. The clips are
   *  silent; the cues are heard the first time round only. `onFrame` runs at the first picture. */
  loop(kind, cv, onFrame) {
    const v = this.el[kind];
    const g = cv.getContext('2d', { willReadFrequently: true });
    let on = true, drawn = false, next = 0, late = [];
    const cues = this.cues[kind];
    const sched = v.requestVideoFrameCallback ? f => v.requestVideoFrameCallback(f) : f => requestAnimationFrame(f);
    const step = () => {
      if (!on) return;
      if (!v.seeking && v.readyState >= 2) {
        this.draw(v, g);
        if (!drawn) { drawn = true; onFrame(); }
        while (next < cues.length && v.currentTime >= cues[next][0]) SFX.play(cues[next++][1]);
      }
      sched(step);
    };
    try { v.currentTime = 0; } catch (e) { /* ignore */ }
    v.muted = true;                              // nothing to hear in it, and muted it may always play
    v.onended = () => {
      if (!on) return;
      next = cues.length;
      v.currentTime = 0;
      v.play().catch(() => {});
    };
    sched(step);
    v.play().catch(() => {                       // no clip: the still picture, with the same sounds
      if (on) late = cues.slice(next).map(([t, name]) => setTimeout(() => SFX.play(name), t * 1000));
      next = cues.length;
    });
    return () => { on = false; late.forEach(clearTimeout); v.onended = null; v.pause(); };
  },
};

/** freeze the current frame of a video onto the backdrop canvas (cover-fit) */
function snap(el) {
  const c = backdrop.getContext('2d');
  const vw = el.videoWidth, vh = el.videoHeight;
  if (!vw) return;
  const s = Math.max(W / vw, H / vh), w = vw * s, h = vh * s;
  try { c.drawImage(el, (W - w) / 2, (H - h) / 2, w, h); } catch (e) { /* ignore */ }
}
function showBackdrop() {
  backdrop.style.zIndex = ++zc;
  backdrop.classList.add('on');
}

/* ---------------------------------------------------- HUD (from Asset/HUD/HUD game 3.svg) */
// Remembered in this browser (../shared/volume.js).
const MIX = window.LifeLabVolume && window.LifeLabVolume.create('situations-volume-v1', { music: 1, effects: 1, voice: 1 });
let MUTE = MIX ? MIX.muted : false;
const setVolume = (el, v) => { if (MIX) window.LifeLabVolume.apply(el, v); else el.volume = v; };
// A wrong choice costs a life; none left ends the run unfinished.
const LIVES = 5;
// Settings popup ("setting.svg"): film sound (Nhạc nền), synthesised effects (Hiệu ứng) and the
// mascot's voice clips (Giọng đọc), 0–1 each, plus the mute button.
const VOL = MIX ? { music: MIX.get('music'), fx: MIX.get('effects'), voice: MIX.get('voice') } : { music: 1, fx: 1, voice: 1 };
const HUD = {
  root: $('#hud'), pz: $('#pause'), paused: false, held: [], key: null,
  build() {
    const H = A.hud;
    const mk = (L, cls, label) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'hb ' + cls; b.setAttribute('aria-label', label);
      b.style.cssText = `left:${L.x * U}px;top:${L.y * U}px;width:${L.w * U}px;height:${L.h * U}px`;
      b.innerHTML = L.svg;
      return b;
    };
    // "HUD game mới": back at the left; the lives pill (Nam's face and the number) and
    // settings at the right, 33px high on the 844 × 390 design.
    const back = mk({ x: 48, y: 22, w: 32, h: 33, svg: '<img src="lifelab/hud-back.svg" alt="" draggable="false">' }, 'h-back', 'Quay lại');
    const cnt = document.createElement('div');
    cnt.className = 'h-count';
    cnt.style.cssText = `left:${670 * U}px;top:${22 * U}px;width:${80 * U}px;height:${33 * U}px`;
    cnt.innerHTML = '<img src="lifelab/hud-lives.svg" alt="" draggable="false">';
    this.num = document.createElement('b');
    this.num.className = 'h-num';
    this.num.style.cssText = `left:${(670 + 50.5) * U}px;top:${(22 + 15) * U}px`;
    this.num.textContent = LIVES;
    const set = mk({ x: 765, y: 22, w: 31, h: 33, svg: '<img src="lifelab/hud-settings.svg" alt="" draggable="false">' }, 'h-set', 'Cài đặt');
    this.root.append(back, cnt, this.num, set);
    for (const b of [back, set]) {
      wireButton(b);
      b.addEventListener('click', e => { e.stopPropagation(); SFX.play('tap'); this.pause(b === set); });
    }
    // pause / settings menu with the two buttons of the design
    this.pz.innerHTML = `<div class="pz-t">Tạm dừng</div>
      <button type="button" class="pz-snd"></button>
      <div class="pz-row"></div>
      <div class="st-card" role="dialog" aria-label="Cài đặt">
        <div class="st-head"><b>Cài đặt</b><button type="button" class="st-mute"></button></div>
        ${[['music', 'Nhạc nền'], ['fx', 'Hiệu ứng'], ['voice', 'Giọng đọc']].map(([k, label]) =>
          `<label class="st-row"><span class="st-l">${label}</span><span class="st-v" data-k="${k}"></span>
           <input type="range" min="0" max="100" step="5" data-k="${k}" aria-label="${label}"></label>`).join('')}
      </div>`;
    this.mute = $('.st-mute', this.pz);
    for (const r of this.pz.querySelectorAll('.st-card input')) {
      r.value = Math.round(VOL[r.dataset.k] * 100);
      r.addEventListener('input', () => { VOL[r.dataset.k] = r.value / 100; this.applySound(); this.paintSound(); });
    }
    wireButton(this.mute);
    this.mute.addEventListener('click', () => { MUTE = !MUTE; this.applySound(); this.paintSound(); SFX.play('tap'); });
    const row = $('.pz-row', this.pz);
    const go = mk({ ...H.btnPrimary, x: 0, y: 0 }, 'pz-b', 'Tiếp tục');
    const again = mk({ ...H.btnSecondary, x: 0, y: 0 }, 'pz-b', 'Chơi lại');
    for (const b of [go, again]) { b.style.width = parseFloat(b.style.width) * 1.5 + "px"; b.style.height = parseFloat(b.style.height) * 1.5 + "px"; }
    row.append(go, again);
    this.snd = $('.pz-snd', this.pz);
    this.applySound();
    this.paintSound();
    for (const b of [go, again, this.snd]) wireButton(b);
    go.addEventListener('click', () => { SFX.play('tap'); this.resume(); });
    again.addEventListener('click', () => { SFX.play('tap'); $('#fader').classList.add('on'); SAVE.clear(); setTimeout(() => location.reload(), 380); });
    this.snd.addEventListener('click', () => { MUTE = !MUTE; this.applySound(); this.paintSound(); SFX.play('tap'); });
    this.pz.addEventListener('click', e => { if (e.target === this.pz) this.resume(); });
  },
  show(on) { this.root.classList.toggle('show', on); },
  count(n, bump = true) {
    this.num.textContent = n;
    if (bump) { this.num.classList.remove('bump'); void this.num.offsetWidth; this.num.classList.add('bump'); }
  },
  /** A wrong choice: the small "−1" badge (hud-minus.svg) slams down at the corner of the lives
   *  pill; the pill beats and the number there drops to `n` (.h-minus in style.css). */
  lose(n) {
    const el = document.createElement('div');
    el.className = 'h-minus';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-label', `Trừ 1 lượt, còn ${n} lượt`);
    el.innerHTML = '<img src="lifelab/hud-minus.svg" alt="" draggable="false">';
    this.root.append(el);
    const pill = $('.h-count', this.root);
    setTimeout(() => {
      this.count(n, false);
      SFX.play('nope');
      for (const e of [pill, this.num]) { e.classList.remove('hit'); void e.offsetWidth; e.classList.add('hit'); }
    }, 430);
    setTimeout(() => el.remove(), 2100);
  },
  paintSound() {
    this.mute.classList.toggle('off', MUTE);
    this.mute.setAttribute('aria-label', MUTE ? 'Bật âm thanh' : 'Tắt âm thanh');
    this.mute.innerHTML = MUTE
      ? '<svg viewBox="0 0 24 24" fill="none"><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M15.5 10l4 4M19.5 10l-4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="none"><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M15 9.5a3.5 3.5 0 0 1 0 5M17.5 7a7 7 0 0 1 0 10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
    for (const v of this.pz.querySelectorAll('.st-v')) v.textContent = Math.round(VOL[v.dataset.k] * 100) + '%';
    for (const r of this.pz.querySelectorAll('.st-card input')) r.style.setProperty('--p', r.value + '%');
    this.snd.classList.toggle('off', MUTE);
    this.snd.innerHTML = (MUTE
      ? '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>Âm thanh: Tắt'
      : '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.6 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg>Âm thanh: Bật');
  },
  applySound() {
    if (SFX.out) SFX.out.gain.value = MUTE ? 0 : 0.3 * VOL.fx;
    for (const v of [vA, vB, ...Object.values(MV.el)]) v.muted = MUTE;
    for (const v of [vA, vB]) setVolume(v, VOL.music);
    for (const v of Object.values(MV.el)) setVolume(v, VOL.voice);
    if (MIX) {
      for (const [k, v] of [['music', VOL.music], ['effects', VOL.fx], ['voice', VOL.voice]]) if (MIX.get(k) !== v) MIX.set(k, v);
      if (MIX.muted !== MUTE) MIX.muted = MUTE;
    }
  },
  pause(settings) {
    if (this.paused) return;
    this.paused = true;
    this.held = [vA, vB, ...Object.values(MV.el)].filter(v => !v.paused && !v.ended);
    this.held.forEach(v => v.pause());
    this.key = keyHandler;
    keyHandler = e => { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.resume(); } };
    this.pz.classList.toggle('settings', !!settings);
    this.pz.hidden = false;
    void this.pz.offsetWidth;
    this.pz.classList.add('on');
  },
  resume() {
    if (!this.paused) return;
    this.paused = false;
    keyHandler = this.key; this.key = null;
    this.pz.classList.remove('on');
    setTimeout(() => { if (!this.paused) this.pz.hidden = true; }, 260);
    this.held.forEach(v => v.play().catch(() => {}));
    this.held = [];
  },
};

/* ---------------------------------------------------- screens */
async function startScreen() {
  const s = makeScreen('start');
  const embers = Array.from({ length: 18 }, () =>
    `<i style="left:${(Math.random() * 100).toFixed(1)}%;--s:${(8 + Math.random() * 16) | 0}px;--t:${(7 + Math.random() * 7).toFixed(1)}s;--d:${(-Math.random() * 12).toFixed(1)}s;--x:${((Math.random() - 0.5) * 240) | 0}px"></i>`).join('');
  s.innerHTML = `
    <div class="st-bg" style="background-image:url('${A.c1.bg}')"></div>
    <div class="st-shade"></div>
    <div class="embers">${embers}</div>
    <div class="st-mascot"><div class="halo"></div></div>
    <div class="st-hi">Chào bạn! Mình là Reddy</div>
    <div class="st-left">
      <div class="chip">${ICON.flame}Phòng cháy chữa cháy</div>
      <h1>Thoát hiểm<span>khỏi khói độc</span></h1>
      <p>Cùng Reddy giúp Nam chọn cách xử lý an toàn khi có cháy trong chung cư.</p>
      <div class="meta"><span>${ICON.cards}5 tình huống</span><span>${ICON.clock}5–10 phút</span><span>${ICON.kid}7–12 tuổi</span></div>
      <div class="go-row"><div class="load"><i></i></div><span class="load-t">Đang tải…</span></div>
    </div>`;
  const m = A.intro.mascot;
  const ml = layerEl({ x: 0, y: 0, w: m.w, h: m.h, svg: m.svg });
  const sc = 560 / (m.h * U);
  ml.style.cssText = `left:${(520 - m.w * U * sc) / 2}px;top:0;width:${m.w * U * sc}px;height:560px`;
  $('.st-mascot', s).appendChild(ml);

  await preload(p => {
    $('.load i', s).style.width = (p * 100).toFixed(0) + '%';
    $('.load-t', s).textContent = 'Đang tải… ' + (p * 100).toFixed(0) + '%';
  });
  const row = $('.go-row', s);
  row.innerHTML = `<button class="btn fire pulse" type="button">${ICON.play}BẮT ĐẦU</button>`;
  const btn = $('.btn', row);
  btn.animate([{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.3,1.6,.5,1)' });
  await waitTap(btn, null, 0, () => {
    // everything here runs inside the user gesture: unlock audio, video and fullscreen
    SFX.init();
    if (isTouch) {
      const de = document.documentElement;
      const fs = de.requestFullscreen || de.webkitRequestFullscreen;
      if (fs) Promise.resolve(fs.call(de, { navigationUI: 'hide' })).then(() => window.screen.orientation && window.screen.orientation.lock && window.screen.orientation.lock('landscape')).catch(() => {});
    }
    const other = vB;                    // unlock the second video element too
    other.dataset.src = SITS[0].v.B;
    other.src = encodeURI(SITS[0].v.B);
    other.muted = true;
    other.play().then(() => { other.pause(); other.currentTime = 0; other.muted = false; }).catch(() => { other.muted = false; });
    V.cur = other;                       // so the intro loads into the first element
    MV.unlock();
  });
}

function preload(onP) {
  const urls = new Set();
  for (const k in A) {
    const o = A[k];
    if (o.bg) urls.add(o.bg);
    JSON.stringify(o).replace(/game\/assets\/img\/[\w-]+\.webp/g, u => urls.add(u));
  }
  const jobs = [...urls].map(u => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = u; }));
  jobs.push(Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), sleep(2500)]));
  jobs.push(new Promise(r => {        // the start of the intro
    const v = vA; v.dataset.src = INTRO; v.src = encodeURI(INTRO); v.preload = 'auto';
    const buffered = () => {           // 6 s in, so the film does not stutter on a slow network
      const b = v.buffered;
      if (b.length && b.end(b.length - 1) >= Math.min(6, v.duration - 0.5)) r();
    };
    v.addEventListener('progress', buffered); v.addEventListener('canplaythrough', buffered);
    v.addEventListener('error', r, { once: true });
    setTimeout(r, 7000);
  }));
  let n = 0;
  jobs.forEach(j => j.then(() => onP(++n / jobs.length)));
  // The two mascot clips are first needed after the opening film, so they wait until the film is
  // in: on a slow phone network they made it stutter. (The answer popup shows a still picture
  // while a clip is not ready.)
  const clips = setInterval(() => {
    const b = vA.buffered;
    if (vA.dataset.src === INTRO && !vA.error && !(b.length && b.end(b.length - 1) >= vA.duration - 1)) return;
    clearInterval(clips);
    for (const v of Object.values(MV.el)) { v.preload = 'auto'; if (v.readyState === 0) v.load(); }
  }, 500);
  return Promise.all([Promise.all(jobs), sleep(700)]);
}

/** Pop giới thiệu mascot */
async function mascotIntro() {
  setDim(true);
  const s = makeScreen('intro');
  const m = layerEl(A.intro.mascot, 'm-in');
  const mi = document.createElement('div');
  mi.className = 'idle'; mi.style.cssText = 'position:absolute;inset:0';
  mi.innerHTML = A.intro.mascot.svg;
  m.innerHTML = ''; m.appendChild(mi);
  s.appendChild(m);
  s.appendChild(layerEl(A.intro.bubble, 'b-in'));
  const hint = document.createElement('div');
  hint.className = 'tap-hint';
  hint.textContent = 'Ấn để tiếp tục';
  s.appendChild(hint);
  dim.classList.add('black');                 // same look as the đúng/sai popups
  s.style.cursor = 'pointer';
  SFX.play('whoosh');
  setTimeout(() => SFX.play('pop'), 150);
  await sleep(650);
  hint.classList.add('show');
  await waitAnywhere(s);
  dim.classList.remove('black');
}

for (let i = 0; i < CHOICES.length; i++) for (const l of LETTERS) new Image().src = choiceArt(i, l);   // ready before each choice

/** Pop up choice — resolves with the picked letter */
function choice(i, off) {
  return new Promise(resolve => {
    const C = A['c' + (i + 1)], sit = SITS[i];
    const s = makeScreen('choice locked');
    // Once an entrance has played, its animation goes: while it is there the element keeps a layer
    // of its own, which is drawn blurred when the stage is turned a quarter on an upright phone.
    s.addEventListener('animationend', e => {
      if (['cardIn', 'mIn', 'bIn'].includes(e.animationName)) e.target.classList.add('landed');
    });
    const cards = C.cards.map((_, k) => {
      const c = document.createElement('div');
      const letter = LETTERS[k];
      c.className = 'card' + (off.has(letter) ? ' off' : '');
      c.style.cssText = `left:${CARD_X + k * CARD_STEP}px;top:${CARD_TOP}px;width:${CARD_W}px;height:${CARD_H}px;--d:${80 + k * 90}ms;--r:${(k - 1) * 5}deg`;
      c.innerHTML = `<div class="ci"><img src="${choiceArt(i, letter)}" alt="" draggable="false"><p>${CHOICES[i][k + 1]}</p></div><span class="no">${ICON.x}</span>`;
      c.tabIndex = 0;
      c.setAttribute('role', 'button');
      c.setAttribute('aria-label', `Lựa chọn ${k + 1}: ${CHOICES[i][k + 1].replace('<br>', ' ')}`);
      s.appendChild(c);
      c.addEventListener('pointerenter', e => {
        if (c.classList.contains('off') || s.classList.contains('locked')) return;
        hot(k);
        if (e.pointerType === 'mouse') SFX.play('tick');
      });
      c.addEventListener('pointerleave', () => { c.classList.remove('hot', 'press'); if (focus === k) focus = -1; });
      c.addEventListener('pointerdown', () => { if (!c.classList.contains('off')) { hot(k); c.classList.add('press'); } });
      c.addEventListener('pointerup', () => c.classList.remove('press'));
      c.addEventListener('click', () => pick(k));
      return c;
    });
    const mw = layerEl(C.mascot, 'm-in');
    mw.innerHTML = `<div class="idle" style="position:absolute;inset:0">${C.mascot.svg}</div>`;
    s.appendChild(mw);
    const q = document.createElement('div');
    q.className = 'q-bubble b-in';
    q.innerHTML = `<p>${CHOICES[i][0]}</p>`;
    s.appendChild(q);

    let focus = -1, done = false;
    function hot(k) {
      cards.forEach((c, j) => c.classList.toggle('hot', j === k));
      focus = k;
      V.prep(sit.v[LETTERS[k]]);          // warm up the video for the hovered answer
    }
    function pick(k) {
      if (done || s.classList.contains('locked')) return;
      const c = cards[k];
      if (c.classList.contains('off')) {
        c.classList.remove('nope'); void c.offsetWidth; c.classList.add('nope');
        SFX.play('nope');
        return;
      }
      done = true;
      keyHandler = null;
      s.classList.add('locked');
      cards.forEach((o, j) => { o.classList.remove('press'); o.classList.toggle('pick', j === k); o.classList.toggle('fade', j !== k); o.classList.toggle('hot', j === k); });
      SFX.play('pick');
      resolve(LETTERS[k]);
    }
    keyHandler = e => {
      const k = '123'.indexOf(e.key);
      if (k >= 0 && e.key.length === 1) { hot(k); pick(k); return; }
      const avail = cards.map((c, j) => c.classList.contains('off') ? -1 : j).filter(j => j >= 0);
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const d = e.key === 'ArrowRight' ? 1 : -1;
        let p = avail.indexOf(focus);
        p = p < 0 ? (d > 0 ? 0 : avail.length - 1) : (p + d + avail.length) % avail.length;
        hot(avail[p]); SFX.play('tick');
      } else if ((e.key === 'Enter' || e.key === ' ') && focus >= 0) { e.preventDefault(); pick(focus); }
    };
    SFX.play('whoosh');
    setTimeout(() => SFX.play('pop'), 120);
    setTimeout(() => s.classList.remove('locked'), 640);
  });
}

/* Pop up giải thích ("Tình huống 1 - đúng / sai", "Component 3"): the scene dims, the mascot
   (happy on a right answer, sad on a wrong one) plays its clip in the middle, and a white box at the
   bottom explains the choice: green with a tick when it is right, red with a cross when not. */
// Short, two lines at most in the box; each follows the book "Kĩ năng phòng cháy và chữa cháy
// cho học sinh tiểu học" (NXB Giáo dục Việt Nam): L = lớp, CĐ = chủ đề, tr. = trang.
const FB_TEXT = {
  '1A': 'Không mở cửa nhé! Cửa đóng giúp chặn khói độc và hơi nóng tràn vào phòng. Chọn lại nào!', // L2 CĐ2 tr.11
  '1B': 'Chính xác! Giữ cửa đóng để chặn khói, rồi gọi ngay 114 để báo cháy nhé!',                      // L2 CĐ4 tr.21
  '1C': 'Bé không tự dập lửa nhé! Hãy tránh xa và gọi người lớn hoặc gọi 114. Chọn lại nào!',          // L3; L4 Phụ lục tr.24
  '2A': 'Chính xác! Dùng khăn, vải thấm nước chèn vào khe hở để ngăn khói lọt vào.',                    // L2 CĐ4 tr.18
  '2B': 'Không tiếc đồ chơi nhé! Quay lại lấy đồ sẽ làm lỡ thời gian thoát nạn. Chọn lại nào!',         // L2 CĐ3 tr.12; L4 tr.25
  '2C': 'Không trốn dưới gầm bàn! Khói vẫn lọt vào và người khác khó tìm thấy Nam. Chọn lại nào!',      // L1 CĐ4; L2 Phụ lục tr.23
  '3A': 'Không đứng thẳng nhé! Khói và hơi nóng bay lên cao, rất dễ hít phải. Chọn lại nào!',           // L2 Phụ lục tr.23
  '3B': 'Chính xác! Cúi thấp người, men theo bờ tường để tránh hít phải khói độc.',                     // L1 CĐ4 tr.22
  '3C': 'Không được quạt cho khói bay đi! Hãy cúi thấp người và di chuyển ngay. Chọn lại nào!',        // L2 CĐ3 tr.15
  '4A': 'Chính xác! Đóng cửa phía sau lưng giúp chặn khói tràn ra ban công.',                           // L5 tr.26
  '4B': 'Tuyệt đối không leo trèo hay nhảy xuống từ trên cao, rất nguy hiểm! Chọn lại nào!',            // L2 CĐ4 tr.18, tr.21
  '4C': 'Không mở rộng cửa nhé! Khói sẽ tràn ra ban công chỗ Nam đang đứng. Chọn lại nào!',            // L5 tr.26
  '5A': 'Không trốn vào góc nhé! Trốn sẽ khiến lính cứu hoả khó tìm thấy Nam. Chọn lại nào!',          // L2 Phụ lục tr.23
  '5B': 'Chính xác! Vẫy khăn và gọi to để lính cứu hoả dễ nhìn thấy Nam.',                              // L2 CĐ4 tr.18
  '5C': 'Chưa phải cách tốt nhất! Vẫy khăn và gọi to giúp mọi người thấy Nam dễ hơn. Chọn lại nào!',    // L2 Phụ lục tr.23
};
const FB_MARK = {
  good: '<svg viewBox="689 20 54 54"><path d="M706 48.3095L714.489 56L725 37" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" stroke="currentColor" fill="none"/></svg>',
  bad: '<svg viewBox="689 154 54 54"><path d="M707.485 189.456L724.456 172.485M724.456 189.456L707.485 172.485" stroke-width="5" stroke-linecap="round" stroke="currentColor" fill="none"/></svg>',
};
const FB_ART = { good: 'game/assets/img/mascot-happy-cut.webp', bad: 'game/assets/img/mascot-sad-cut.webp' };
// ready before the first answer; FB_ART stands in while a clip cannot be shown
for (const src of [...Object.values(FB_ART), 'lifelab/hud-minus.svg']) { const im = new Image(); im.src = src; }

/** Pop up giải thích. Resolves when the player taps anywhere. */
async function feedback(i, letter, ok) {
  const kind = ok ? 'good' : 'bad';
  setDim(true, true);
  dim.classList.add('fbshade');
  const s = makeScreen('fb2 ' + kind);
  s.innerHTML = `<canvas class="fbbg" width="${W}" height="${H}"></canvas><img class="fm" src="${FB_ART[kind]}" alt="" hidden>
    <canvas class="fmv" width="${MV.crop.w}" height="${MV.crop.h}"></canvas>
    <div class="fbox" role="status"><p>${FB_TEXT[(i + 1) + letter] || ''}</p><span class="fmark">${FB_MARK[kind]}</span></div>
    <div class="tap-hint">Ấn để tiếp tục</div>`;
  // The scene behind, frozen and darkened inside the popup itself: a playing or paused film can
  // be drawn above the page's own layers (a video overlay), so a plain shade over it may not show.
  const g = $('.fbbg', s).getContext('2d');
  if (backdrop.classList.contains('on')) g.drawImage(backdrop, 0, 0, W, H);
  const film = [...document.querySelectorAll('#media video.on')].sort((a, b) => (+b.style.zIndex || 0) - (+a.style.zIndex || 0))[0];
  if (film && film.videoWidth) {
    const k = Math.max(W / film.videoWidth, H / film.videoHeight), fw = film.videoWidth * k, fh = film.videoHeight * k;
    try { g.drawImage(film, (W - fw) / 2, (H - fh) / 2, fw, fh); } catch (e) { /* ignore */ }
  }
  // the mascot's clip, with a sound for each thing it does; its still picture if no frame has come after a moment
  const still = $('.fm', s);
  const late = setTimeout(() => { still.hidden = false; }, 700);
  const stop = MV.loop(kind, $('.fmv', s), () => { clearTimeout(late); still.hidden = true; });
  await raf(); await raf();
  s.classList.add('in');
  SFX.play('whoosh');
  if (ok) setTimeout(() => FX.burst(W / 2, 250, 110), 200);
  await sleep(700);
  $('.tap-hint', s).classList.add('show');
  await waitAnywhere(s);
  clearTimeout(late);
  stop();
  dim.classList.remove('fbshade');
}

/** resolves on a tap anywhere on the screen (or Enter / Space) */
function waitAnywhere(scr) {
  return new Promise(res => {
    const go = e => {
      if (e && e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
      if (e && e.preventDefault) e.preventDefault();
      scr.removeEventListener('click', go);
      keyHandler = null;
      SFX.play('tap');
      res();
    };
    scr.addEventListener('click', go);
    keyHandler = go;
  });
}

/** Màn hình kết quả. `done`: situations solved; fewer than all five means no life was left.
 *  Points as in the app's scoring.ts: 50 with one life left, 100 with all five, rounded to 10;
 *  same ratings (90, 70, 50). */
async function result(mistakes, done = SITS.length) {
  const won = done === SITS.length;
  const safety = won ? Math.round(5 + 5 * (LIVES - 1 - mistakes) / (LIVES - 1)) * 10 : 0;
  const stars = !won ? 0 : safety >= 90 ? 3 : safety >= 70 ? 2 : 1;
  const title = ['CHƯA HOÀN THÀNH', 'HOÀN THÀNH!', 'TỐT LẮM!', 'XUẤT SẮC!'][stars];
  setDim(true, true);
  const s = makeScreen('res');
  Object.assign(s.dataset, { won, done, mistakes });   // read by lifelab-bridge.js
  s.innerHTML = `
    <div class="card-r">
      <div class="ribbon${stars ? '' : ' warn'}">${title}</div>
      <div class="rstars">${[0, 1, 2].map(k => k < stars ? STAR('#FFD45C', '#E89A00') : STAR('#DCE7F2', '#B7C7D8')).join('')}</div>
      <div class="rscore">Chỉ số an toàn <b>${safety}%</b><span class="sep"></span>${mistakes === 0 ? 'Không chọn sai lần nào' : 'Chọn sai ' + mistakes + ' lần'}</div>
      <div class="rlearn"><h3>Kỹ năng em đã thực hành</h3>
        <ul>${LESSONS.map((t, k) => `<li title="${t}"><i style="--c:${LESSON_COL[k]}">${LESSON_ICON[k]}<b>${k + 1}</b></i><span>${LESSON_SHORT[k]}</span></li>`).join('')}</ul></div>
      <div class="rnote">${ICON.bulb}<span>Nếu có lối thoát an toàn, hãy thoát ra bằng cầu thang bộ, không dùng thang máy. Khi lối ra bị khói chặn: tìm nơi tạm trú, báo vị trí và làm theo lực lượng cứu hộ.</span></div>
      <div class="rbtns"><button class="btn retry" type="button">${ICON.retry}Chơi lại</button></div>
    </div>
    <div class="rm"><div class="layer m-in idle">${A.c1.mascot.svg}</div></div>
    <div class="rbub">${won ? 'Nam an toàn rồi! Cảm ơn bạn nhé!' : 'Hết lượt rồi! Mình thử lại nhé!'}</div>`;
  SFX.play('whoosh');
  await sleep(550);
  const st = [...s.querySelectorAll('.rstars .st')];
  for (let k = 0; k < 3; k++) {
    st[k].classList.add('show');
    if (k < stars) SFX.play('star', k);
    await sleep(260);
  }
  if (stars >= 2) { SFX.play('fanfare'); FX.rain(160); FX.burst(W / 2, 200, 70); }
  const lis = [...s.querySelectorAll('.rlearn li')];
  for (const li of lis) { li.classList.add('show'); await sleep(110); }
  await waitTap($('.rbtns .btn', s), null);
}

/* ---------------------------------------------------- saved run */
// A run left half way, kept on this device until it is finished or started over: the situation
// to go on with, the wrong choices so far and the answers already ruled out in that situation.
const SAVE = {
  key: 'situations-run-v1',
  read() {
    try {
      const s = JSON.parse(localStorage.getItem(this.key));
      const ok = s && Number.isInteger(s.at) && s.at >= 0 && s.at <= SITS.length &&
        Number.isInteger(s.mistakes) && s.mistakes >= 0 && s.mistakes < LIVES && Array.isArray(s.off);
      return ok ? { at: s.at, mistakes: s.mistakes, off: s.off.filter(l => LETTERS.includes(l)), met: !!s.met } : null;
    } catch (e) { return null; }
  },
  write(s) { try { localStorage.setItem(this.key, JSON.stringify({ met: true, ...s })); } catch (e) { /* ignore */ } },
  clear() { try { localStorage.removeItem(this.key); } catch (e) { /* ignore */ } },
};
window.LifeLabSave = SAVE;   // the menu in lifelab-bridge.js

/* ---------------------------------------------------- story */
async function situation(i, state) {
  const sit = SITS[i];
  const off = new Set(state.off);
  state.off = [];
  for (;;) {
    HUD.show(false);                             // the choice has the screen to itself
    setDim(true);
    const letter = await choice(i, off);
    const ok = letter === sit.ok;
    // Saved as soon as the choice is made, so leaving during its film does not take it back.
    if (ok) SAVE.write({ at: i + 1, mistakes: state.mistakes, off: [] });
    else if (state.mistakes + 1 >= LIVES) SAVE.clear();
    else SAVE.write({ at: i, mistakes: state.mistakes + 1, off: [...off, letter] });
    const playing = V.play(sit.v[letter]);      // start right away (inside the tap) while the cards fade
    await sleep(260);
    clearUI(); setDim(false);
    HUD.show(true);
    await playing;
    if (!ok) {                                   // the life goes on the scene itself, before the explanation
      HUD.lose(LIVES - state.mistakes - 1);
      await sleep(1700);
      while (HUD.paused) await sleep(200);
    }
    await feedback(i, letter, ok);
    clearUI();
    if (ok) return;
    off.add(letter);
    state.mistakes++;                            // HUD.lose() has already shown it
    if (state.mistakes >= LIVES) return;
    showBackdrop();                              // back to the scene before the decision
  }
}

async function run() {
  // "Tiếp tục" on the menu (window.llContinue) goes on with the run that was left.
  const saved = window.llContinue ? SAVE.read() : null;
  window.llContinue = false;
  const state = { mistakes: saved ? saved.mistakes : 0, off: saved ? saved.off : [] };
  const from = saved ? saved.at : 0;
  if (!saved) SAVE.write({ at: 0, mistakes: 0, off: [], met: false });
  clearUI(); setDim(false);
  HUD.count(LIVES - state.mistakes, false);
  HUD.show(true);
  let el;
  if (from === 0) {
    el = await V.play(INTRO);
    snap(el);
    // Reddy's greeting is shown once; a replay from the end popup (LifeLab) goes on without it.
    if (!window.llReplay && !(saved && saved.met)) await mascotIntro();
    if (!saved || !saved.met) SAVE.write({ at: 0, mistakes: 0, off: [] });
    clearUI();
    showBackdrop();
  }
  let done = from;
  for (let i = from; i < SITS.length; i++) {
    if (i > 0) {
      const p = V.play(SITS[i].lead);
      setDim(false);
      el = await p;
      snap(el);
      showBackdrop();
    }
    await situation(i, state);
    if (state.mistakes >= LIVES) break;
    done++;
  }
  if (done === SITS.length) {
    const p = V.play(OUTRO);
    setDim(false);
    await p;
  }
  HUD.show(false);
  SAVE.clear();
  await result(state.mistakes, done);
  clearUI();
  const f = $('#fader');
  f.classList.add('on');
  await sleep(420);
  setDim(false);
  backdrop.classList.remove('on');
  f.classList.remove('on');
  return run();
}

(async () => {
  HUD.build();
  window.LifeLabHUD = HUD;   // lets lifelab-bridge.js open the shared pause popup
  const q = new URLSearchParams(location.search);
  if (q.get('dev') === 'result') { SFX.init(); await result(+q.get('m') || 0); }   // quick preview of the result screen
  await startScreen();
  clearUI();
  run();
})();

})();
