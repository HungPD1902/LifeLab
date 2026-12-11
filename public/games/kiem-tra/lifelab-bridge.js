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

  // Figma "Game 4 · Hướng dẫn" (2181:8507): the "KIỂM TRA KIẾN THỨC" intro popup over the first
  // question. The clock waits (the game's own pause, with its menu kept hidden) until "Bắt đầu nào!".
  const intro = () => {
    const menu = $('pause');
    document.querySelector('[data-act="pause"]')?.click();
    if (menu) menu.hidden = true;
    const css = document.createElement('style');
    css.textContent =
      '.ll-intro{position:fixed;inset:0;z-index:2147482000;display:grid;place-items:center;padding:20px;background:rgba(33,33,33,.75)}' +
      '.ll-intro-card{position:relative;box-sizing:border-box;width:350px;max-width:100%;display:flex;flex-direction:column;gap:16px;padding:24px 20px 16px;' +
      'background:#F7FCFF;border:1px solid #96DFFF;border-radius:16px;animation:llIntroIn .35s cubic-bezier(.3,1.5,.5,1)}' +
      '.ll-intro-card img{position:absolute;left:16px;top:3px;width:99px;height:94px;pointer-events:none}' +
      '.ll-intro-card h2{margin:0;padding-left:64px;font:700 24px/32px LLPauseQuicksand,Quicksand,sans-serif;color:#1989E2;text-align:center}' +
      '.ll-intro-card p{margin:0;font:500 14px/18px Quicksand,sans-serif;color:#03355F;text-align:center}' +
      '@keyframes llIntroIn{from{transform:scale(.85);opacity:0}to{transform:none;opacity:1}}';
    document.head.append(css);
    const layer = document.createElement('div');
    layer.className = 'll-intro';
    layer.innerHTML =
      '<div class="ll-intro-card" role="dialog" aria-modal="true" aria-labelledby="ll-intro-title">' +
      '<img src="img/intro-mascot.png" alt="">' +
      '<h2 id="ll-intro-title">KIỂM TRA<br>KIẾN THỨC</h2>' +
      '<p>Đọc câu hỏi, chọn một đáp án rồi bấm Kiểm tra. Hãy hoàn thành các câu hỏi trước khi hết giờ nhé!</p>' +
      '<button type="button" class="ll-pause-btn primary">Bắt đầu nào!</button></div>';
    const go = layer.querySelector('button');
    go.addEventListener('click', (event) => {
      event.stopPropagation();
      layer.remove();
      menu?.querySelector('[data-act="resume"]')?.click();
    });
    document.body.append(layer);
    go.focus({ preventScroll: true });
  };
  intro();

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
