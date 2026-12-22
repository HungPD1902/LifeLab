// Figma "Game/Pause popup": Tạm dừng · Tiếp tục · Chơi lại · Thoát trò chơi.
// `volume` ({ mix, rows }, see volume.js) adds the volume sliders and a mute button.
// LifeLabPause.open({ resume, restart, exit, volume }) shows it; Escape or "Tiếp tục" resumes.
(() => {
  'use strict';
  let layer = null, handlers = null;
  const onKey = (e) => { if (layer && e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); pick('resume'); } };
  function close() {
    if (!layer) return;
    const old = layer; layer = null; handlers = null;
    old.classList.remove('on');
    document.removeEventListener('keydown', onKey, true);
    setTimeout(() => old.remove(), 200);
  }
  function pick(kind) { const fn = handlers && handlers[kind]; close(); if (fn) fn(); }
  function open(h) {
    if (layer) return;
    handlers = h || {};
    layer = document.createElement('div');
    layer.className = 'll-pause';
    layer.innerHTML = '<div class="ll-pause-card" role="dialog" aria-modal="true" aria-labelledby="ll-pause-title">' +
      '<h2 class="ll-pause-title" id="ll-pause-title">Tạm dừng</h2><div class="ll-pause-actions">' +
      '<button type="button" class="ll-pause-btn primary" data-k="resume">Tiếp tục</button>' +
      '<button type="button" class="ll-pause-btn outline" data-k="restart">Chơi lại</button>' +
      '<button type="button" class="ll-pause-btn text" data-k="exit">Thoát trò chơi</button></div></div>';
    for (const b of layer.querySelectorAll('[data-k]')) b.addEventListener('click', (e) => { e.stopPropagation(); pick(b.dataset.k); });
    if (handlers.volume && window.LifeLabVolume) {
      layer.querySelector('.ll-pause-actions').before(window.LifeLabVolume.panel(handlers.volume.mix, handlers.volume.rows));
    }
    for (const t of ['pointerdown', 'touchstart', 'click']) layer.addEventListener(t, (e) => e.stopPropagation());
    document.body.append(layer);
    document.addEventListener('keydown', onKey, true);
    void layer.offsetWidth; layer.classList.add('on');
    layer.querySelector('.primary').focus({ preventScroll: true });
  }
  window.LifeLabPause = { open, close, get isOpen() { return !!layer; } };
})();
