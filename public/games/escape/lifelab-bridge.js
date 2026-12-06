// LifeLab adapter: connects the standalone game 2 build to the app's lesson flow.
// game.js declares its helpers at the top level, so wrapping them here changes
// what the game calls without editing the published source.
(() => {
  'use strict';
  const post = (type, data = {}) => window.parent.postMessage({ type: `lifelab:game:${type}`, game: 2, ...data }, '*');

  // Lesson numbering follows the LifeLab course: Bài 1 tìm nguy cơ, Bài 2 thoát hiểm.
  const title = document.querySelector('.header h1');
  if (title) title.textContent = 'Bài 2: Thoát hiểm';

  // The decorative chevron becomes a real back button.
  const chevron = document.querySelector('.header > span');
  if (chevron) {
    const back = document.createElement('button');
    back.id = 'lifelab-back';
    back.className = 'lifelab-back';
    back.type = 'button';
    back.innerHTML = chevron.innerHTML;
    back.setAttribute('aria-label', 'Về bài 2');
    back.onclick = () => post('back');
    chevron.replaceWith(back);
    const style = document.createElement('style');
    style.textContent =
      '.header .lifelab-back{display:grid;place-items:center;width:32px;height:32px;padding:0;border:0;background:none;color:inherit;cursor:pointer}';
    document.head.append(style);
  }

  const showModal = window.modal;
  window.modal = (heading, body, buttons, icon) => {
    if (heading === 'Giải cứu thành công!') {
      post('result', { won: true, moves, score });
      buttons = [['Tiếp tục Bài 3 →', () => post('continue')], ...buttons.map(([label, fn]) => [label, fn, true])];
    } else if (heading === 'Thử lại nhé!') {
      post('result', { won: false, moves, score });
    }
    return showModal(heading, body, buttons, icon);
  };
})();
