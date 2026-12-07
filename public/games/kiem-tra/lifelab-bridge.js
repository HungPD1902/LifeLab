// LifeLab adapter: connects the standalone game 4 build ("Bài 4: Kiểm tra kiến thức") to the
// app's lesson flow without editing the game itself. main.js keeps its state in a closure, so
// this file works only through the page: it clicks, listens and watches the screens.
(() => {
  'use strict';
  const post = (type, data = {}) =>
    window.parent.postMessage({ type: `lifelab:game:${type}`, game: 4, ...data }, '*');
  const $ = (id) => document.getElementById(id);

  // The app's own "Bài 4" screen already shows the goal and the "Kiểm tra" button, so the game
  // opens straight on the first question. Its result card is hidden: the app opens "Kết quả".
  const style = document.createElement('style');
  style.textContent = '#scr-intro{display:none}#scr-result{visibility:hidden!important}';
  document.head.append(style);
  document.querySelector('[data-act="start"]')?.click();

  // Safe-area insets: the iOS app passes its own (its web view reports 0 to CSS env()).
  const app = window.lifelabSafeArea;
  if (app) {
    const root = document.documentElement.style;
    if (app.top != null) root.setProperty('--sat', `${app.top}px`);
    if (app.bottom != null) root.setProperty('--sab', `${app.bottom}px`);
  }

  // "Thoát trò chơi" (pause menu) and the back arrows leave the game for the Bài 4 screen.
  document.addEventListener(
    'click',
    (event) => {
      const exit = event.target.closest('[data-act="exit"]');
      if (!exit) return;
      event.stopPropagation();
      post(exit.closest('#scr-result') ? 'continue' : 'back');
    },
    true,
  );

  // finish() fills in the stats, then switches to the result screen.
  const result = $('scr-result');
  let shown = false;
  new MutationObserver(() => {
    const active = result.classList.contains('active');
    if (active === shown) return;
    shown = active;
    if (!active) return;
    const [correct, total] = ($('rs-ok')?.textContent ?? '0/10').split('/').map(Number);
    const [mm, ss] = ($('rs-time')?.textContent ?? '00:00').split(':').map(Number);
    post('result', {
      won: correct >= 5,
      correct,
      total: total || 10,
      elapsed: mm * 60 + ss,
    });
  }).observe(result, { attributes: true, attributeFilter: ['class'] });
})();
