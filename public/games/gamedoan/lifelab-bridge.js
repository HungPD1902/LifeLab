// LifeLab adapter: connects the standalone game 1 build to the app's lesson flow.
// The game itself stays byte-for-byte identical to the published build.
(() => {
  'use strict';
  const app = window.LearningApp;
  const root = document.getElementById('learning-app');
  const post = (type, data = {}) => window.parent.postMessage({ type: `lifelab:game:${type}`, game: 1, ...data }, '*');

  // The header back button leaves the game instead of opening the pause menu.
  const back = document.getElementById('house-back');
  if (back) {
    back.setAttribute('aria-label', 'Về bài 1');
    const enable = () => { if (back.disabled) back.disabled = false; };
    new MutationObserver(enable).observe(back, { attributes: true, attributeFilter: ['disabled'] });
    enable();
    back.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopImmediatePropagation();
      post('back');
    }, true);
  }

  // Report each finished run, then offer the next lesson on a win.
  let last = null;
  const showResult = app.showGameResult;
  app.showGameResult = (result) => {
    last = result;
    post('result', {
      won: Boolean(result.won),
      stars: result.stars,
      mistakes: result.mistakes,
      elapsed: Math.round(result.elapsed),
    });
    showResult(result);
  };
  const addContinue = () => {
    if (root.hidden || root.dataset.screen !== 'results' || !last?.won) return;
    const actions = root.querySelector('.learn-actions');
    if (!actions || actions.querySelector('[data-action="lifelab-next"]')) return;
    actions.insertAdjacentHTML(
      'afterbegin',
      '<button class="learn-primary ds-button ds-primary" data-action="lifelab-next">Tiếp tục Bài 2 →</button>',
    );
    actions.querySelector('[data-action="result-replay"]')?.classList.replace('ds-primary', 'ds-secondary');
  };
  new MutationObserver(addContinue).observe(root, { childList: true, attributes: true });
  root.addEventListener('click', (event) => {
    if (event.target.closest('button')?.dataset.action === 'lifelab-next') post('continue');
  });
})();
