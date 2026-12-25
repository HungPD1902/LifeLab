'use strict';

// The public link opens the game directly; only results and review have screens.
window.LearningApp = (() => {
  const root = $('learning-app'), courseKey = 'safe-kitchen-course-v1';
  let course;
  try { course = JSON.parse(localStorage.getItem(courseKey)); } catch {}
  if (!course || typeof course !== 'object' || Array.isArray(course)) course = {};
  course.gameBestScore = Math.max(0, Math.min(100, Number(course.gameBestScore) || 0));
  let currentResult = null;
  const paths = {
    back:'M15 18l-6-6 6-6M9 12h12', arrow:'M5 12h14m-5-5 5 5-5 5',
    chevron:'m9 6 6 6-6 6', home:'m3 10 9-7 9 7v10H3zM9 20v-7h6v7',
    shield:'m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6z',
    heart:'M20 5c-3-3-6-1-8 1-2-2-5-4-8-1-6 6 8 16 8 16S26 11 20 5z',
    people:'M3 21v-3c0-5 12-5 12 0v3M17 13c4 0 5 2 5 5v3M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8M17 4a3 3 0 0 1 0 6',
    flame:'M12 2c2 7 7 6 7 13a7 7 0 0 1-14 0c0-3 2-5 4-7-1 5 3 5 3 1z',
    book:'M12 5v16M12 6C9 3 5 3 2 5v14c3-2 7-2 10 1 3-3 7-3 10-1V5c-3-2-7-2-10 1z',
    user:'M4 21v-3c0-6 16-6 16 0v3M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8',
    check:'m5 12 4 4L19 6', checked:'M8 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-8M7 11l4 4L21 3',
    lock:'M6 10h12v11H6zM8 10V6a4 4 0 0 1 8 0v4M12 14v3',
    play:'m8 4 12 8-12 8z', search:'M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14m5 12 6 6',
    bookmark:'M6 3h12v18l-6-4-6 4z', clock:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18m0 4v5l3 2',
    gift:'M3 9h18v4H3zM5 13v8h14v-8M12 9v12M12 9C3 9 4 1 9 3c2 1 3 6 3 6s1-5 3-6c5-2 6 6-3 6',
    bolt:'m13 2-9 12h7l-1 8 10-13h-7z', chart:'M4 21V3M4 21h17M7 15l5-5 4 3 5-7',
    trophy:'M7 3h10v7c0 6-10 6-10 0zM7 5H3v3c0 4 4 4 4 4M17 5h4v3c0 4-4 4-4 4M12 15v6M8 21h8',
    replay:'M4 9a9 9 0 1 1 0 7M4 3v6h6', exit:'M10 3H3v18h7M9 12h12m-5-5 5 5-5 5'
  };
  const icon = name => `<svg class="learn-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name] || paths.book}"/></svg>`;
  const action = (name, text, secondary = false) => `<button class="${secondary ? 'learn-secondary ds-button ds-secondary' : 'learn-primary ds-button ds-primary'}" data-action="${name}">${text}</button>`;
  const clockText = seconds => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  const header = (title, back) => `<header class="learn-header">${back ? `<button class="learn-icon-button" data-route="${back}" aria-label="Quay lại">${icon('back')}</button>` : '<span class="learn-icon-button" aria-hidden="true"></span>'}<h1 tabindex="-1">${title}</h1><span class="learn-icon-button" aria-hidden="true"></span></header>`;
  const frame = (head, content, actions = '') => `${head}<div class="learn-content">${content}</div>${actions ? `<div class="learn-actions">${actions}</div>` : ''}`;
  function resultScreen() {
    const r = currentResult;
    if (!r) return "";
    const pass = r.completed;
    return frame(header('Kết quả'), `<section class="learn-result"><div class="learn-score-label">Điểm của bé</div><strong class="learn-score">${r.score}</strong><p>${icon('trophy')} Điểm tốt nhất: ${r.best}/100</p><p>${pass ? 'Bé đã tìm đủ 8 nguy cơ trong căn nhà!' : 'Mỗi lần thử, mình lại tiến bộ thêm một chút!'}</p></section><div class="learn-stats"><div><strong>${r.correct}/${r.total}</strong><small>Nguy cơ tìm thấy</small></div><div><strong>${r.mistakes}</strong><small>Lần chạm nhầm</small></div><div><strong>${clockText(r.elapsed)}</strong><small>Thời gian chơi</small></div></div><div class="learn-result-body"><section><h2>Kết quả học tập</h2><div class="learn-result-outcomes"><p>${icon(pass ? 'checked' : 'book')}${pass ? 'Bé đã khám phá và xử lý đủ các nguy cơ.' : 'Cùng ôn lại và thử thêm lần nữa nhé.'}</p><p>${icon('shield')}Nhận biết nguy cơ và quan sát cách xử lý an toàn.</p><button class="ds-button ds-text ds-32" data-action="result-review">${icon('replay')}Xem lại những tình huống trong lượt này.</button></div></section><section><h2>${icon('gift')} Phần thưởng nhận được</h2><div class="learn-rewards"><div class="learn-reward">${icon('bolt')}<strong>+${r.pieces} mảnh</strong><small>${r.pieces ? 'Tiến bộ mới của bé' : r.completed ? 'Đã nhận mảnh thành tích này' : 'Hoàn thành bài để nhận mảnh'}</small></div><div class="learn-reward">${icon('trophy')}<strong>${r.stars} / 3 sao</strong><small>Thành tích lượt chơi</small></div></div></section></div>`,action('result-replay',`${icon('replay')} Chơi lại`));
  }
  function reviewScreen() {
    const r = currentResult;
    if (!r) return "";
    let cards;
    cards = CONFIG.hazards.filter(h=>r.foundIDs.includes(h.id)).map(h=>`<article class="learn-review-card"><h2>✓ ${esc(h.title)}</h2><p>${esc(h.why)}</p><p><strong>Phòng tránh:</strong> ${esc(h.prevention)}</p></article>`).join('');
    cards += CONFIG.normal.filter(n=>r.wrongIDs.includes(n.id)).map(n=>`<article class="learn-review-card"><h2>${esc(n.title)}</h2><p>${esc(n.reason)}</p></article>`).join('');
    return frame(header('Cùng Tí xem lại','results'),`<div class="learn-review-list">${cards || '<p class="learn-muted">Chưa có đồ vật nào được chọn trong lượt này. Hãy thử lại cùng Tí nhé!</p>'}</div>`,action('back-results','Quay lại kết quả'));
  }
  function revealGame() {
    root.hidden = true;
    $('game-screen').hidden = false;
  }
  function startGame(updateHistory = true) {
    currentResult = null;
    root.replaceChildren();
    revealGame(); reset(); centerCamera();
    if (updateHistory && location.hash !== '#play') history.pushState(null,'','#play');
  }
  function navigate(name, replace = false) {
    if (!currentResult || !['results','result-review'].includes(name)) {
      if (state === 'result') startGame(false); else revealGame();
      history.replaceState(null,'','#play');
      return;
    }
    clearLessonTimers(); $('overlay').replaceChildren(); $('hint-region').hidden = true; $('scene-toast').hidden = true;
    setState('result'); root.hidden = false; $('game-screen').hidden = true; root.dataset.screen = name;
    root.innerHTML = name === 'results' ? resultScreen() : reviewScreen();
    if (location.hash !== '#'+name) history[replace ? 'replaceState' : 'pushState'](null,'','#'+name);
    root.querySelector('h1')?.focus({preventScroll:true});
  }
  function showGameResult(r) {
    // Same as the app's result.ts: by the time left, 1:30 → 100 down to
    // 50 under 0:30 in steps of 15 seconds; out of time is an unfinished run: 0.
    // As in the app's scoring.ts: 50 with no time left, 100 from 90 seconds, rounded to 10.
    const score = r.won ? Math.round(5 + 5 * Math.min(90, r.seconds) / 90) * 10 : 0;
    course.gameBestScore = Math.max(course.gameBestScore,score);
    try { localStorage.setItem(courseKey, JSON.stringify(course)); } catch {}
    currentResult = {score,best:course.gameBestScore,correct:found.size,total:CONFIG.hazards.length,mistakes:r.mistakes,elapsed:Math.round(r.elapsed),pieces:r.added,stars:r.stars,completed:r.won,foundIDs:[...found],wrongIDs:[...wrong]};
    navigate('results');
  }
  root.addEventListener('click',event=>{
    const button = event.target.closest('button');
    if (!button || button.disabled) return;
    if (button.dataset.route) { navigate(button.dataset.route); return; }
    switch (button.dataset.action) {
      case 'result-replay': startGame(); break;
      case 'result-review': navigate('result-review'); break;
      case 'back-results': navigate('results'); break;
    }
  });
  window.addEventListener('popstate',()=>navigate(location.hash.slice(1),true));
  // Normalize old shared links such as #library and #fire too.
  history.replaceState(null,'','#play');
  startGame(false);
  return {revealGame,showGameResult,navigate,startGame};
})();
