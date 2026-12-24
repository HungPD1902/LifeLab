// LifeLab adapter: connects the standalone game 2 build to the app's lesson flow.
// game.js declares its helpers at the top level, so wrapping them here changes
// what the game calls without editing the published source.
(() => {
  'use strict';
  const post = (type, data = {}) => window.parent.postMessage({ type: `lifelab:game:${type}`, game: 2, ...data }, '*');

  // Lesson numbering follows the LifeLab course: Bài 1 tìm nguy cơ, Bài 2 thoát hiểm.
  const title = document.querySelector('.header h1');
  if (title) title.textContent = 'Bài 2: Tìm đường thoát hiểm';

  // The decorative chevron becomes a real back button.
  const chevron = document.querySelector('.header > span');
  if (chevron) {
    const back = document.createElement('button');
    back.id = 'lifelab-back';
    back.className = 'lifelab-back';
    back.type = 'button';
    back.innerHTML = chevron.innerHTML;
    back.setAttribute('aria-label', 'Quay lại');
    // Pause popup: go on, play again or leave the game.
    back.onclick = () => pauseMenu();
    chevron.replaceWith(back);
    const style = document.createElement('style');
    style.textContent =
      '.header .lifelab-back{display:grid;place-items:center;width:28px;height:28px;padding:0;border:0;background:none;color:inherit;cursor:pointer}';
    document.head.append(style);
  }

  // The layout is drawn for a 390×844 screen. On shorter screens (an iPhone web view, mobile
  // browsers with toolbars) scale the whole game down to fit instead of cutting off the D-pad.
  // In a full-screen web view (viewport-fit=cover) the game also stays clear of the status bar
  // and home indicator while its background fills the screen edge to edge. The dimmed overlay
  // moves to the page so it still covers everything.
  const game = document.getElementById('game');
  const overlay = document.getElementById('overlay');
  if (game) {
    const probe = document.createElement('div');
    probe.style.cssText =
      'position:fixed;left:0;top:0;width:0;visibility:hidden;pointer-events:none;' +
      'padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)';
    document.body.append(probe);
    const fit = () => {
      game.style.transform = '';
      game.style.minHeight = '';
      // The iOS app passes its insets in (its web view reports 0 to CSS env()).
      const inset = getComputedStyle(probe);
      const app = window.lifelabSafeArea || {};
      const top = app.top ?? (parseFloat(inset.paddingTop) || 0);
      const bottom = app.bottom ?? (parseFloat(inset.paddingBottom) || 0);
      const room = window.innerHeight - top - bottom;
      // The game is always laid out 390 wide (board-v2.css), so narrower phones scale it too.
      const scale = Math.min(1, room / game.offsetHeight, window.innerWidth / game.offsetWidth);
      const shrink = scale < 0.995;
      // Scaled by the width, the game would end above the screen's bottom edge: keep it full height.
      if (shrink) game.style.minHeight = `${Math.max(784, room / scale)}px`;
      const adjust = shrink || top > 0 || bottom > 0 || window.innerWidth > game.offsetWidth;
      game.style.transformOrigin = 'top center';
      game.style.transform = adjust
        ? `translateY(${top}px)${shrink ? ` scale(${scale})` : ''}`
        : '';
      const look = getComputedStyle(game);
      document.body.style.background = adjust
        ? look.backgroundImage !== 'none'
          ? look.backgroundImage
          : look.backgroundColor
        : '';
      document.body.style.minHeight = adjust ? '100vh' : '';
      document.documentElement.style.overflow = adjust ? 'hidden' : '';
      if (overlay) {
        if (adjust && overlay.parentElement === game) document.body.append(overlay);
        if (!adjust && overlay.parentElement !== game) game.append(overlay);
        overlay.style.position = adjust ? 'fixed' : '';
      }
    };
    window.addEventListener('resize', fit);
    fit();
  }

  // The game's own win / lose cards give way to the end popup (shared/end.js), which the app
  // opens once it has the run; "Chơi lại" there starts the journey again from map 1, with no
  // intro card or tutorial (both show only once per page).
  const showModal = window.modal;
  window.modal = (heading, body, buttons, icon) => {
    if (heading === 'Giải cứu thành công!') return post('result', { won: true, moves, score, total: MOVES });
    if (heading === 'Thử lại nhé!') return post('result', { won: false, moves, score: 0, total: MOVES });
    return showModal(heading, body, buttons, icon);
  };
  if (window.LifeLabEnd) window.LifeLabEnd.replay = () => start(0);
})();
