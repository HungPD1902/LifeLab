// The popup that ends every game (Figma "Hoàn thành" 1:2226 / "Chưa ht" 1:2272), shared by the
// 4 games. The game reports its run to the app (lifelab:game:result); the app works out the
// score and the reward and sends them back here as {type: 'lifelab:app:end', won, score,
// stars, pieces}. Then:
//   Hoàn thành:      "Chơi lại" plays again · "Tiếp tục" opens the app's "Kết quả" page.
//   Chưa hoàn thành: "Quay lại" leaves for the skill page · "Chơi lại" plays again.
// Playing again restarts the game in this same page (so sound and video stay unlocked) with
// no tutorial or intro: each game's bridge sets LifeLabEnd.replay to do that, and may set
// LifeLabEnd.mount to the element the popup belongs in (game 3's turned viewport).
(() => {
  'use strict';
  const base = (document.currentScript?.src || '').replace(/[^/]*$/, '');
  const post = (type) => window.parent.postMessage({ type: `lifelab:game:${type}` }, '*');
  let shown = null;
  let timer = 0;
  let landing = 0;

  // ---- The card slams in from in front of the screen (end.css); SLAM_MS later it lands, with a
  // thud. Winning: 10 s of fireworks and confetti over the card, with a brass fanfare, bangs,
  // applause and bells. Losing: a drooping "wah wah wah waaah", then a hopeful turn up. Both are
  // about as loud as the games' own music. All sound is made in Web Audio, and everything ends
  // early when the popup closes.
  const SLAM_MS = 300;
  const PARTY_MS = 10000;
  let audio = null;
  let stopParty = null;
  // Sound may only start from a tap, so every tap in the game keeps the audio context awake.
  const unlock = () => {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state !== 'running') audio.resume().catch(() => {});
    } catch {}
  };
  for (const type of ['pointerdown', 'touchend', 'click']) window.addEventListener(type, unlock, { capture: true, passive: true });
  // Game 1 keeps its own sound settings (audio.js); the other games' are in volume.js.
  const volume = () => {
    try {
      // eslint-disable-next-line no-undef
      if (typeof gameAudio !== 'undefined') return gameAudio.settings.muted ? 0 : gameAudio.settings.effects;
    } catch {}
    const mix = window.LifeLabVolume?.mix;
    if (mix) return mix.muted ? 0 : mix.get('effects');
    return 0.75;
  };

  function sounds() {
    const level = volume();
    if (!audio || !level) return { thud() {}, win() {}, lose() {}, bang() {}, stop() {} };
    const out = audio.createGain();
    const limiter = audio.createDynamicsCompressor();
    const master = audio.createGain();
    // The limiter only catches the peaks; the child's volume setting comes after it, so it counts.
    limiter.threshold.value = -9;
    limiter.knee.value = 6;
    limiter.ratio.value = 12;
    limiter.attack.value = 0.002;
    limiter.release.value = 0.15;
    master.gain.value = level;
    out.connect(limiter);
    limiter.connect(master);
    master.connect(audio.destination);
    const note = (freq, at, length, gain, type = 'triangle') => {
      const osc = audio.createOscillator();
      const env = audio.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      env.gain.setValueAtTime(0.0001, at);
      env.gain.exponentialRampToValueAtTime(gain, at + 0.02);
      env.gain.exponentialRampToValueAtTime(gain * 0.4, at + length * 0.75);
      env.gain.exponentialRampToValueAtTime(0.0001, at + length);
      osc.connect(env);
      env.connect(out);
      osc.start(at);
      osc.stop(at + length + 0.05);
    };
    const noise = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    // A burst of filtered noise.
    const hiss = (kind, freq, at, length, gain) => {
      const src = audio.createBufferSource();
      const filter = audio.createBiquadFilter();
      const env = audio.createGain();
      src.buffer = noise;
      filter.type = kind;
      filter.frequency.value = freq;
      env.gain.setValueAtTime(gain, at);
      env.gain.exponentialRampToValueAtTime(0.0001, at + length);
      src.connect(filter);
      filter.connect(env);
      env.connect(out);
      src.start(at, Math.random() * 0.4);
      src.stop(at + length);
    };
    // [frequency, beat, length in beats]; a beat is 0.17 s. Call, answer, then the final chord.
    const tune = [
      [523, 0, 1.5], [659, 1, 1.5], [784, 2, 1.5], [1047, 3, 4],
      [784, 7, 1.5], [1047, 8, 5],
      [587, 14, 1.5], [698, 15, 1.5], [880, 16, 1.5], [1175, 17, 4],
      [880, 21, 1.5], [1175, 22, 5],
      [659, 28, 1.5], [784, 29, 1.5], [1047, 30, 1.5], [1319, 31, 4], [1175, 35, 2], [1319, 37, 2],
      [523, 39, 16], [659, 39, 16], [784, 39, 16], [1047, 39, 16], [1568, 39, 16],
    ];
    // The brass under the tune: [chord, beat, length in beats]. "Ta ta ta TAAA" to open with.
    const brass = [
      [[262, 523, 659, 784], 0, 0.8], [[262, 523, 659, 784], 1, 0.8], [[262, 523, 659, 784], 2, 0.8], [[262, 523, 659, 784, 1047], 3, 4],
      [[294, 587, 698, 880], 17, 4],
      [[330, 659, 784, 1047], 31, 4],
      [[262, 392, 523, 659, 784, 1047], 39, 14],
    ];
    const chord = (freqs, at, length, gain) => {
      const soft = audio.createBiquadFilter();
      const env = audio.createGain();
      soft.type = 'lowpass';
      soft.frequency.setValueAtTime(900, at);
      soft.frequency.linearRampToValueAtTime(3800, at + 0.06);
      soft.frequency.linearRampToValueAtTime(1500, at + length);
      env.gain.setValueAtTime(0.0001, at);
      env.gain.exponentialRampToValueAtTime(gain, at + 0.025);
      env.gain.setValueAtTime(gain, at + length * 0.7);
      env.gain.exponentialRampToValueAtTime(0.0001, at + length);
      soft.connect(env);
      env.connect(out);
      for (const freq of freqs) {
        for (const detune of [-6, 6]) {
          const osc = audio.createOscillator();
          osc.type = 'sawtooth';
          osc.frequency.value = freq;
          osc.detune.value = detune;
          osc.connect(soft);
          osc.start(at);
          osc.stop(at + length + 0.05);
        }
      }
    };
    // A note that slides from one pitch to another, like a muted trombone.
    const slide = (from, to, at, length, gain) => {
      const osc = audio.createOscillator();
      const soft = audio.createBiquadFilter();
      const env = audio.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(from, at);
      osc.frequency.exponentialRampToValueAtTime(to, at + length);
      soft.type = 'lowpass';
      // Open and close, for the "wah"; high enough for a phone's small speaker.
      soft.Q.value = 4;
      soft.frequency.setValueAtTime(450, at);
      soft.frequency.linearRampToValueAtTime(2200, at + length * 0.35);
      soft.frequency.linearRampToValueAtTime(500, at + length);
      env.gain.setValueAtTime(0.0001, at);
      env.gain.exponentialRampToValueAtTime(gain, at + 0.05);
      env.gain.setValueAtTime(gain, at + length * 0.75);
      env.gain.exponentialRampToValueAtTime(0.0001, at + length);
      osc.connect(soft);
      soft.connect(env);
      env.connect(out);
      osc.start(at);
      osc.stop(at + length + 0.05);
    };
    return {
      // The card landing: a drop in pitch and a slap.
      thud() {
        const now = audio.currentTime;
        const osc = audio.createOscillator();
        const env = audio.createGain();
        osc.frequency.setValueAtTime(170, now);
        osc.frequency.exponentialRampToValueAtTime(45, now + 0.25);
        env.gain.setValueAtTime(0.8, now);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
        osc.connect(env);
        env.connect(out);
        osc.start(now);
        osc.stop(now + 0.4);
        hiss('lowpass', 1400, now, 0.16, 0.45);
      },
      win() {
        const start = audio.currentTime + 0.12;
        for (const [freq, beat, length] of tune) {
          note(freq, start + beat * 0.17, length * 0.17, 0.4);
          note(freq / 2, start + beat * 0.17, length * 0.17, 0.12, 'square');
        }
        for (const [freqs, beat, length] of brass) chord(freqs, start + beat * 0.17, length * 0.17, 0.09);
        // Bells running up under the last chord.
        for (let i = 0; i < 12; i++) note([1047, 1319, 1568, 2093][i % 4] * (i > 7 ? 1.5 : 1), start + 6.9 + i * 0.13, 0.6, 0.14, 'sine');
        // Applause: many small claps, thinning out.
        for (let i = 0; i < 150; i++) hiss('bandpass', 900 + Math.random() * 1500, start + 0.2 + 5 * Math.pow(Math.random(), 1.4), 0.07, 0.2 + Math.random() * 0.2);
      },
      // Three falling steps and a long droop, then three notes up: try again.
      lose() {
        const start = audio.currentTime + 0.2;
        for (const [from, to, at, length] of [[311, 294, 0, 0.42], [294, 277, 0.48, 0.42], [277, 262, 0.96, 0.42], [262, 185, 1.44, 1.3]]) {
          slide(from, to, start + at, length, 0.4);
          slide(from * 2, to * 2, start + at, length, 0.12);
        }
        note(392, start + 3, 0.5, 0.35);
        note(523, start + 3.25, 0.5, 0.35);
        note(659, start + 3.5, 1.1, 0.35);
      },
      bang() {
        const now = audio.currentTime;
        // A low thump and its crackle.
        for (const [kind, freq, gain, length] of [['lowpass', 500, 0.5, 0.5], ['highpass', 3500, 0.07, 0.9]]) {
          hiss(kind, freq * (0.8 + Math.random() * 0.5), now, length, gain);
        }
      },
      stop() {
        master.gain.setTargetAtTime(0, audio.currentTime, 0.08);
        setTimeout(() => master.disconnect(), 600);
      },
    };
  }

  function party(el, sound) {
    const canvas = document.createElement('canvas');
    canvas.className = 'll-end-party';
    canvas.setAttribute('aria-hidden', 'true');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    if (!still) {
      el.append(canvas);
      const w = el.clientWidth;
      const h = el.clientHeight;
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      const pen = canvas.getContext('2d');
      pen.scale(ratio, ratio);
      const colours = ['#FFD45C', '#FF7A59', '#64CEFC', '#8FD14F', '#FF8FC7', '#FFFFFF', '#B59CFF'];
      const any = (list) => list[Math.floor(Math.random() * list.length)];
      let bits = [];
      let next = 0;
      let paper = 0;
      const begun = performance.now();
      let last = begun;
      const burst = (x, y) => {
        sound.bang();
        const colour = any(colours);
        const second = any(colours);
        const speed = Math.min(w, h) * (0.45 + Math.random() * 0.3);
        for (let i = 0; i < 60; i++) {
          const angle = (i / 60) * Math.PI * 2;
          const v = speed * (i % 3 ? 1 : 0.55) * (0.9 + Math.random() * 0.2);
          bits.push({ kind: 'spark', x, y, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v, age: 0, life: 1.3 + Math.random() * 0.6, colour: i % 3 ? colour : second });
        }
      };
      // The landing throws sparks and paper out from around the card.
      const box = el.querySelector('.ll-end-box');
      const cx = w / 2;
      const cy = h / 2;
      for (let i = 0; i < 90; i++) {
        const angle = Math.random() * Math.PI * 2;
        const v = 260 + Math.random() * 420;
        const x = cx + (Math.cos(angle) * box.offsetWidth) / 2.2;
        const y = cy + (Math.sin(angle) * box.offsetHeight) / 2.2;
        bits.push({ kind: 'spark', x, y, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v, age: 0, life: 0.9 + Math.random() * 0.7, colour: any(colours) });
      }
      const step = (now) => {
        const dt = Math.min(0.12, (now - last) / 1000);
        const time = now - begun;
        last = now;
        if (time < PARTY_MS - 1800 && time >= next) {
          // A rocket climbs from the bottom and bursts in the upper half; they come in faster
          // for the last two seconds.
          const top = h * (0.1 + Math.random() * 0.32);
          bits.push({ kind: 'rocket', x: w * (0.12 + Math.random() * 0.76), y: h, vy: -(h - top) / 0.65, top, age: 0, life: 2, colour: '#FFF3C4' });
          next = time + (time > PARTY_MS - 4000 ? 260 : 620);
        }
        if (time < PARTY_MS - 3000 && time >= paper) {
          bits.push({ kind: 'paper', x: Math.random() * w, y: -12, vx: (Math.random() - 0.5) * 40, vy: 110 + Math.random() * 90, age: 0, life: 8, turn: Math.random() * 6, colour: any(colours) });
          paper = time + 45;
        }
        pen.clearRect(0, 0, w, h);
        for (const b of bits) {
          b.age += dt;
          if (b.kind === 'spark') {
            const drag = Math.pow(0.12, dt);
            b.vx *= drag;
            b.vy = b.vy * drag + 90 * dt;
          }
          const dx = (b.vx || 0) * dt;
          const dy = b.vy * dt;
          b.x += dx;
          b.y += dy;
          pen.fillStyle = pen.strokeStyle = b.colour;
          pen.globalAlpha = b.kind === 'spark' ? Math.max(0, 1 - b.age / b.life) : 1;
          if (b.kind === 'paper') {
            pen.save();
            pen.translate(b.x + Math.sin(b.age * 3 + b.turn) * 10, b.y);
            pen.rotate(b.turn + b.age * 3);
            pen.fillRect(-4, -6 * Math.abs(Math.cos(b.age * 5)), 8, 12 * Math.abs(Math.cos(b.age * 5)));
            pen.restore();
          } else {
            pen.lineWidth = b.kind === 'rocket' ? 3 : 2.5;
            pen.lineCap = 'round';
            pen.beginPath();
            pen.moveTo(b.x - (b.kind === 'rocket' ? 0 : dx * 3), b.y - (b.kind === 'rocket' ? -18 : dy * 3));
            pen.lineTo(b.x + 0.01, b.y);
            pen.stroke();
          }
          if (b.kind === 'rocket' && b.y <= b.top) {
            b.age = b.life;
            b.done = true;
          }
        }
        pen.globalAlpha = 1;
        const arrived = bits.filter((b) => b.done);
        bits = bits.filter((b) => b.age < b.life && b.y < h + 20);
        for (const b of arrived) burst(b.x, b.y);
        if (time < PARTY_MS || bits.length) frame = requestAnimationFrame(step);
        else canvas.remove();
      };
      frame = requestAnimationFrame(step);
    }
    return () => cancelAnimationFrame(frame);
  }

  function hide() {
    clearTimeout(timer);
    cancelAnimationFrame(landing);
    const el = shown;
    shown = null;
    stopParty?.();
    stopParty = null;
    if (!el) return;
    el.classList.remove('on');
    setTimeout(() => el.remove(), 260);
  }

  function show({ won, score = 0, stars = 0, pieces = 0 }) {
    hide();
    const el = document.createElement('div');
    el.className = 'll-end' + (won ? '' : ' fail');
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.tabIndex = -1;
    el.setAttribute('aria-label', won ? `Hoàn thành, ${score} điểm` : 'Chưa hoàn thành');
    const img = (file) => `${base}img/end/${file}`;
    const body = won
      ? `<p class="ll-end-score">${score}</p>
         <div class="ll-end-pill">
           <span><img src="${img('star.webp')}" alt="Sao">${stars}</span><i></i>
           <span><img src="${img('piece.webp')}" alt="Mảnh">${pieces}</span>
         </div>
         <div class="ll-end-actions">
           <button type="button" class="ll-end-btn outline" data-end="again">Chơi lại</button>
           <button type="button" class="ll-end-btn green" data-end="next">Tiếp tục</button>
         </div>`
      : `<div class="ll-end-mascot">
           <img class="shadow" src="${img('shadow.svg')}" alt="">
           <div class="crop"><img src="${img('mascot-sad.png')}" alt=""></div>
         </div>
         <div class="ll-end-actions">
           <button type="button" class="ll-end-btn outline" data-end="back">Quay lại</button>
           <button type="button" class="ll-end-btn blue" data-end="again">Chơi lại</button>
         </div>`;
    el.innerHTML = `<div class="ll-end-box">
        <img class="ll-end-ribbon" src="${img(won ? 'ribbon-done.svg' : 'ribbon-fail.svg')}" alt="${won ? 'Hoàn thành' : 'Chưa hoàn thành'}">
        <div class="ll-end-card">${body}</div>
      </div>`;
    // Taps stay in the popup: the game underneath must not react to them.
    for (const type of ['pointerdown', 'pointerup', 'touchstart', 'mousedown', 'keydown']) {
      el.addEventListener(type, (event) => event.stopPropagation());
    }
    el.addEventListener('click', (event) => {
      event.stopPropagation();
      const act = event.target.closest('[data-end]')?.dataset.end;
      if (!act) return;
      if (act === 'next') post('open-result');
      else if (act === 'back') post('back');
      else {
        hide();
        window.LifeLabEnd.replay?.();
      }
    });
    (window.LifeLabEnd.mount || document.body).append(el);
    shown = el;
    // The dialog itself takes the focus, so no button starts with a focus ring.
    el.focus({ preventScroll: true });
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (shown !== el) return;
      el.classList.add('on');
      const land = () => {
        const sound = sounds();
        sound.thud();
        el.classList.add('landed');
        if (won) sound.win();
        else sound.lose();
        const stopFireworks = won ? party(el, sound) : null;
        stopParty = () => {
          stopFireworks?.();
          sound.stop();
        };
      };
      // Follow the animation itself, so the thud meets the landing on a slow phone too.
      const slam = el.querySelector('.ll-end-box').getAnimations?.()[0];
      const wait = () => {
        if (!slam || slam.currentTime >= SLAM_MS) land();
        else landing = requestAnimationFrame(wait);
      };
      wait();
    }));
  }

  window.LifeLabEnd = { show, hide, replay: null, mount: null };
  window.addEventListener('message', (event) => {
    if (event.source !== window.parent || event.data?.type !== 'lifelab:app:end') return;
    // A moment on the game's last frame first.
    clearTimeout(timer);
    timer = setTimeout(() => show(event.data), 600);
  });
})();
