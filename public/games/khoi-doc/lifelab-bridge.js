// LifeLab adapter: connects the standalone game 3 build ("Thoát hiểm khỏi khói độc") to the
// app's lesson flow without editing the game itself. main.js keeps its state in a closure, so
// this file works only through the page: it restyles the stage and watches the screens.
(() => {
  'use strict';
  const post = (type, data = {}) =>
    window.parent.postMessage({ type: `lifelab:game:${type}`, game: 3, ...data }, '*');
  const W = 1688;
  const H = 780;
  const viewport = document.getElementById('viewport');
  const stage = document.getElementById('stage');
  const ui = document.getElementById('ui');
  const pause = document.getElementById('pause');

  // The app is locked to portrait, but the game is drawn landscape. Instead of the game's
  // "rotate your phone" screen, turn the whole stage a quarter turn so it fills a phone held
  // sideways. The game's own result card is hidden: the app opens its "Kết quả" screen instead.
  const style = document.createElement('style');
  style.textContent = `
    #rotate{display:none!important}
    .scr.res{visibility:hidden}
    .pz-row{align-items:center}
    .lifelab-exit{height:118px;padding:0 48px;border-radius:999px;border:6px solid #fff;
      background:#FFEDE8;color:#C2381E;font:800 44px/1 var(--font-title);box-shadow:0 8px 0 #E8A99B;
      transition:transform .16s cubic-bezier(.3,1.6,.5,1)}
    .lifelab-exit:active{transform:scale(.94)}`;
  document.head.append(style);

  // Safe-area insets: the iOS app passes its own (its web view reports 0 to CSS env()).
  const probe = document.createElement('div');
  probe.style.cssText =
    'position:fixed;left:0;top:0;width:0;visibility:hidden;pointer-events:none;' +
    'padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)';
  document.body.append(probe);

  // Runs after the game's own fit() (registered first) and replaces its transform.
  const fit = () => {
    const inset = getComputedStyle(probe);
    const app = window.lifelabSafeArea || {};
    const top = app.top ?? (parseFloat(inset.paddingTop) || 0);
    const bottom = app.bottom ?? (parseFloat(inset.paddingBottom) || 0);
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const portrait = vh > vw;
    if (portrait) {
      // Rotated a quarter turn clockwise: the viewport's width runs down the screen.
      Object.assign(viewport.style, {
        inset: 'auto',
        width: `${vh}px`,
        height: `${vw}px`,
        left: `${(vw - vh) / 2}px`,
        top: `${(vh - vw) / 2}px`,
        transform: 'rotate(90deg)',
      });
    } else {
      Object.assign(viewport.style, {
        inset: '',
        width: '',
        height: '',
        left: '',
        top: '',
        transform: '',
      });
    }
    const long = portrait ? vh - top - bottom : vw;
    const short = portrait ? vw : vh - top - bottom;
    const s = Math.min(long / W, short / H);
    const shift = (top - bottom) / 2;
    const dx = portrait ? shift : 0;
    const dy = portrait ? 0 : shift;
    stage.style.transform = `translate(${-W * s / 2 + dx}px,${-H * s / 2 + dy}px) scale(${s})`;
  };
  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', () => setTimeout(fit, 300));
  fit();

  // The pause menu (opened by the HUD's back and settings buttons) gets a way out of the game.
  const row = pause && pause.querySelector('.pz-row');
  if (row) {
    const exit = document.createElement('button');
    exit.type = 'button';
    exit.className = 'lifelab-exit';
    exit.textContent = 'Về bài 3';
    exit.setAttribute('aria-label', 'Thoát game, về bài 3');
    exit.addEventListener('click', () => post('back'));
    row.append(exit);
  }

  // The result screen appears once the five situations and the outro are over. Its score line
  // reads "Chọn sai N lần" (or "Không chọn sai lần nào").
  const started = Date.now();
  let sent = null;
  new MutationObserver(() => {
    const screen = ui.querySelector('.scr.res:not(.out)');
    if (!screen) {
      sent = null;
      return;
    }
    if (sent === screen) return;
    sent = screen;
    const line = screen.querySelector('.rscore')?.textContent ?? '';
    const mistakes = Number(/Chọn sai (\d+)/.exec(line)?.[1] ?? 0);
    post('result', {
      won: true,
      mistakes,
      total: 5,
      elapsed: (Date.now() - started) / 1000,
    });
  }).observe(ui, { childList: true });
})();
