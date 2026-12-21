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

  function hide() {
    clearTimeout(timer);
    const el = shown;
    shown = null;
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
    el.setAttribute('aria-label', won ? `Hoàn thành, ${score} điểm` : 'Chưa hoàn thành');
    const img = (file) => `${base}img/end/${file}`;
    const body = won
      ? `<p class="ll-end-score">${score}</p>
         <div class="ll-end-pill">
           <span><img src="${img('star.svg')}" alt="Sao">${stars}</span><i></i>
           <span><img src="${img('piece.png')}" alt="Mảnh">${pieces}</span>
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
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on')));
    setTimeout(() => el.querySelector('.ll-end-btn:last-child')?.focus({ preventScroll: true }), 300);
  }

  window.LifeLabEnd = { show, hide, replay: null, mount: null };
  window.addEventListener('message', (event) => {
    if (event.source !== window.parent || event.data?.type !== 'lifelab:app:end') return;
    // A moment on the game's last frame first.
    clearTimeout(timer);
    timer = setTimeout(() => show(event.data), 600);
  });
})();
