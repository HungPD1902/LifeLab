// Figma "Game/Pause popup": Tạm dừng · Tiếp tục · Chơi lại · Thoát trò chơi.
// The games' back button opens it: LifeLabPause.open({ resume, restart, exit }); Escape or "Tiếp
// tục" resumes. Their settings button opens the sound levels only: LifeLabPause.settings({ mix,
// rows, resume }), see volume.js; "Xong", Escape or a tap outside the card closes it.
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
  const button = (kind, look, label) => `<button type="button" class="ll-pause-btn ${look}" data-k="${kind}">${label}</button>`;
  function show(title, buttons, h) {
    if (layer) return;
    handlers = h || {};
    layer = document.createElement('div');
    layer.className = 'll-pause';
    layer.innerHTML = '<div class="ll-pause-card" role="dialog" aria-modal="true" aria-labelledby="ll-pause-title">' +
      '<h2 class="ll-pause-title" id="ll-pause-title">' + title + '</h2><div class="ll-pause-actions">' + buttons + '</div></div>';
    for (const b of layer.querySelectorAll('[data-k]')) b.addEventListener('click', (e) => { e.stopPropagation(); pick(b.dataset.k); });
    if (handlers.mix) {
      layer.querySelector('.ll-pause-actions').before(window.LifeLabVolume.panel(handlers.mix, handlers.rows));
      layer.addEventListener('click', (e) => { if (e.target === layer) pick('resume'); });
    }
    for (const t of ['pointerdown', 'touchstart', 'click']) layer.addEventListener(t, (e) => e.stopPropagation());
    document.body.append(layer);
    document.addEventListener('keydown', onKey, true);
    void layer.offsetWidth; layer.classList.add('on');
    layer.querySelector('.primary').focus({ preventScroll: true });
  }
  const open = (h) => show('Tạm dừng', button('resume', 'primary', 'Tiếp tục') + button('restart', 'outline', 'Chơi lại') + button('exit', 'text', 'Thoát trò chơi'), h);
  const settings = (h) => show('Cài đặt', button('resume', 'primary', 'Xong'), h);
  window.LifeLabPause = { open, settings, close, get isOpen() { return !!layer; } };
})();
