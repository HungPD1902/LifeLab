// Sound levels, shared by the 4 games.
// LifeLabVolume.create(key, defaults): a game's levels (0–1 each) and mute, remembered in this
//   browser. The latest one is LifeLabVolume.mix; the end popup (end.js) follows its effects.
// LifeLabVolume.apply(el, level): sets an <audio>/<video> element's level.
// LifeLabVolume.panel(mix, rows): the sliders and mute button of the pause popup (pause.css).
(() => {
  'use strict';
  const clamp = (v) => Math.max(0, Math.min(1, Number(v) || 0));

  function create(key, defaults) {
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(key)) || {}; } catch {}
    const levels = {};
    for (const k in defaults) levels[k] = Number.isFinite(saved[k]) ? clamp(saved[k]) : defaults[k];
    let muted = saved.muted === true;
    const changed = () => {
      try { localStorage.setItem(key, JSON.stringify({ ...levels, muted })); } catch {}
      mix.onchange?.();
    };
    const mix = {
      get: (k) => levels[k],
      set(k, v) { levels[k] = clamp(v); changed(); },
      get muted() { return muted; },
      set muted(v) { muted = !!v; changed(); },
      // Set by the game: called after a change / to let the child hear the new level of `k`.
      onchange: null,
      preview: null,
    };
    window.LifeLabVolume.mix = mix;
    return mix;
  }

  // iPhones ignore `el.volume` (it always reads 1), so there the sound goes through a Web Audio
  // gain instead. That needs a tap first; until then the wanted level waits.
  const probe = document.createElement('audio');
  probe.volume = 0.5;
  const settable = probe.volume === 0.5;
  const wanted = new Map();
  const gains = new Map();
  let ctx = null;
  function route(el, level) {
    let gain = gains.get(el);
    if (!gain) {
      if (level === 1 || ctx?.state !== 'running') return;
      gain = ctx.createGain();
      ctx.createMediaElementSource(el).connect(gain);
      gain.connect(ctx.destination);
      gains.set(el, gain);
    }
    gain.gain.value = level;
  }
  function apply(el, level) {
    if (settable) { el.volume = clamp(level); return; }
    wanted.set(el, clamp(level));
    try { route(el, clamp(level)); } catch {}
  }
  if (!settable) {
    const wake = () => {
      try {
        ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
        const all = () => wanted.forEach((level, el) => { try { route(el, level); } catch {} });
        if (ctx.state === 'running') all(); else ctx.resume().then(all).catch(() => {});
      } catch {}
    };
    for (const t of ['pointerdown', 'touchend', 'click']) addEventListener(t, wake, { capture: true, passive: true });
  }

  const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/>';
  /** `rows`: [['music', 'Nhạc nền'], …], the levels this game has. */
  function panel(mix, rows) {
    const box = document.createElement('div');
    box.className = 'll-vol';
    box.innerHTML = '<button type="button" class="ll-vol-mute"></button>' + rows.map(([k, label]) =>
      `<label class="ll-vol-row"><span>${label}</span><output></output><input type="range" min="0" max="100" step="5" data-k="${k}" aria-label="Âm lượng ${label.toLowerCase()}"></label>`).join('');
    const mute = box.querySelector('.ll-vol-mute');
    const paint = () => {
      box.classList.toggle('off', mix.muted);
      mute.setAttribute('aria-label', mix.muted ? 'Bật âm thanh' : 'Tắt âm thanh');
      mute.innerHTML = ICON + (mix.muted ? '<path d="M15.5 10l4 4M19.5 10l-4 4"/></svg>' : '<path d="M15 9.5a3.5 3.5 0 0 1 0 5M17.5 7a7 7 0 0 1 0 10"/></svg>');
      for (const input of box.querySelectorAll('input')) {
        input.value = Math.round(mix.get(input.dataset.k) * 100);
        input.style.setProperty('--p', `${input.value}%`);
        input.previousElementSibling.textContent = `${input.value}%`;
      }
    };
    mute.addEventListener('click', () => { mix.muted = !mix.muted; paint(); });
    for (const input of box.querySelectorAll('input')) {
      input.addEventListener('input', () => { mix.set(input.dataset.k, input.value / 100); paint(); });
      input.addEventListener('change', () => mix.preview?.(input.dataset.k));
    }
    paint();
    return box;
  }
  window.LifeLabVolume = { create, apply, panel, mix: null };
})();
