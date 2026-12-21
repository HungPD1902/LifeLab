// A hint is paid for by watching an ad. LifeLabAd.offer({ onReward, onClose }) asks first
// ("Xem quảng cáo" / "Để sau"), then plays the ad; onReward runs once it was watched to the end,
// onClose when the child backs out.
// The ad here is a stand-in with LifeLab's own picture and a 5 s countdown: no ad network is
// connected. To use a real one, replace LifeLabAd.play(done), and call done(watched).
(() => {
  'use strict';
  const SECONDS = 5;
  const base = (document.currentScript?.src || '').replace(/[^/]*$/, '');

  function layer(className, label, html) {
    const el = document.createElement('div');
    el.className = className;
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', label);
    el.innerHTML = html;
    // Taps and keys stay here: the game underneath must not react to them.
    for (const type of ['pointerdown', 'pointerup', 'touchstart', 'click', 'keydown'])
      el.addEventListener(type, (event) => event.stopPropagation());
    document.body.append(el);
    void el.offsetWidth;
    el.classList.add('on');
    return el;
  }
  function remove(el) {
    el.classList.remove('on');
    setTimeout(() => el.remove(), 200);
  }

  function play(done) {
    const el = layer('ll-ad', 'Quảng cáo', `
      <div class="ll-ad-top"><span class="ll-ad-tag">Quảng cáo</span>
        <span class="ll-ad-count" aria-live="off">${SECONDS}</span>
        <button type="button" class="ll-ad-x" aria-label="Đóng quảng cáo, không nhận gợi ý">×</button></div>
      <div class="ll-ad-body"><img src="${base}img/intro-mascot.png" alt="" draggable="false">
        <h2>LifeLab</h2><p>Học kỹ năng sống<br>qua những trò chơi thú vị!</p></div>
      <div class="ll-ad-foot"><div class="ll-ad-bar"><i></i></div>
        <button type="button" class="ll-pause-btn primary" disabled>Nhận gợi ý</button></div>`);
    const count = el.querySelector('.ll-ad-count');
    const bar = el.querySelector('.ll-ad-bar i');
    const reward = el.querySelector('.ll-pause-btn');
    let watched = 0;
    let last = performance.now();
    // Only time with the ad on screen counts.
    const timer = setInterval(() => {
      const now = performance.now();
      if (!document.hidden) watched += Math.min(500, now - last) / 1000;
      last = now;
      count.textContent = String(Math.max(0, Math.ceil(SECONDS - watched)));
      bar.style.width = `${Math.min(100, (watched / SECONDS) * 100)}%`;
      if (watched < SECONDS) return;
      clearInterval(timer);
      count.hidden = true;
      reward.disabled = false;
      reward.focus({ preventScroll: true });
    }, 100);
    const end = (ok) => {
      clearInterval(timer);
      remove(el);
      done(ok);
    };
    reward.addEventListener('click', () => end(true), { once: true });
    // Closed after the full time still counts as watched.
    el.querySelector('.ll-ad-x').addEventListener('click', () => end(watched >= SECONDS), { once: true });
  }

  function offer({ onReward, onClose }) {
    const el = layer('ll-pause ll-ad-ask', 'Xem quảng cáo để nhận gợi ý', `
      <div class="llx-card"><h2 class="llx-title">Bé cần gợi ý?</h2>
        <p class="llx-text">Xem hết <b>một quảng cáo ngắn</b> để nhận 1 gợi ý nhé!</p>
        <button type="button" class="ll-pause-btn primary" data-ad="yes">Xem quảng cáo</button>
        <button type="button" class="ll-pause-btn outline" data-ad="no">Để sau</button></div>`);
    let picked = false;
    const pick = (yes) => {
      if (picked) return;
      picked = true;
      remove(el);
      if (yes) window.LifeLabAd.play((watched) => (watched ? onReward() : onClose()));
      else onClose();
    };
    el.querySelector('[data-ad="yes"]').addEventListener('click', () => pick(true));
    el.querySelector('[data-ad="no"]').addEventListener('click', () => pick(false));
    el.querySelector('[data-ad="yes"]').focus({ preventScroll: true });
  }

  window.LifeLabAd = { offer, play };
})();
