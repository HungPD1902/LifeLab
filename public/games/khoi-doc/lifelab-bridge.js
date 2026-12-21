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
    .lifelab-exit:active{transform:scale(.94)}
    @font-face{font-family:LLQuicksand;font-weight:700;src:url(lifelab/Quicksand_700Bold.ttf)}
    @font-face{font-family:LLQuicksand;font-weight:500;src:url(lifelab/Quicksand_500Medium.ttf)}
    .scr.start.ll>:not(.st-bg):not(.ll-pop){display:none!important}
    .scr.start.ll .st-bg{filter:none}
    .ll-pop .ll-load{position:absolute;left:0;right:0;top:calc(100% + 22px);text-align:center;
      font:700 30px/1 LLQuicksand,sans-serif;color:#fff;text-shadow:0 2px 6px rgba(0,0,0,.45)}
    .ll-pop.ready .ll-load{display:none}
    .ll-pop button:disabled{cursor:default;opacity:.6}
    .scr.start.ll .st-bg::after{content:'';position:absolute;inset:0;background:rgba(0,0,0,.3);box-shadow:inset 0 0 80px 68px rgba(0,0,0,.19)}
    .scr.intro .ll-room{position:absolute;inset:0;background-size:cover;background-position:center;
      opacity:0;animation:llRoomIn .45s ease forwards}
    .scr.intro .ll-room::after{content:'';position:absolute;inset:0;background:rgba(0,30,60,.18)}
    /* Reddy's greeting (new design): the room stays light, no HUD, Reddy with the shield at the
       bottom left and a white speech bubble with a blue border pointing at him. */
    #stage:has(.scr.intro.ll:not(.out)) #hud{opacity:0!important;pointer-events:none!important}
    #stage:has(.scr.intro.ll:not(.out)) #hud *{pointer-events:none!important}
    .scr.intro.ll>.layer{display:none!important}
    .scr.intro .ll-reddy{position:absolute;left:56px;top:452px;width:310px;height:292px;
      animation:llReddyIn .6s cubic-bezier(.3,1.5,.5,1) both}
    .scr.intro .ll-reddy img{width:100%;height:100%;display:block;animation:llMenuBob 2.6s ease-in-out .6s infinite}
    .scr.intro .ll-say{position:absolute;left:396px;top:484px;width:1180px;box-sizing:border-box;
      padding:34px 52px;background:#fff;border:6px solid #20B3F3;border-radius:44px;
      box-shadow:0 8px 0 #0075B5;font:700 36px/52px LLQuicksand,sans-serif;color:#03355F;
      transform-origin:0 70%;animation:llSayIn .5s .2s cubic-bezier(.3,1.5,.5,1) both}
    .scr.intro .ll-say::before,.scr.intro .ll-say::after{content:'';position:absolute;top:96px;
      border-style:solid;border-color:transparent}
    .scr.intro .ll-say::before{left:-40px;border-width:22px 40px 22px 0;border-right-color:#20B3F3}
    .scr.intro .ll-say::after{left:-28px;top:103px;border-width:15px 30px 15px 0;border-right-color:#fff}
    .scr.intro .ll-say b{color:#1989E2}
    @keyframes llReddyIn{from{transform:translateY(120px);opacity:0}to{transform:none;opacity:1}}
    @keyframes llSayIn{from{transform:scale(.5);opacity:0}to{transform:none;opacity:1}}
    @keyframes llMenuBob{0%,100%{transform:none}50%{transform:translateY(-8px)}}
    @keyframes llRoomIn{to{opacity:1}}
    .scr.intro .tap-hint{display:none}
    /* "Game/Intro popup" (1802:6942): the shared 350px card at (247, 89), drawn 2× on the stage. */
    .ll-pop{position:absolute;left:494px;top:178px;width:700px;animation:llPop .45s cubic-bezier(.3,1.5,.5,1) both}
    .ll-pop .ll-card-fit{width:350px;height:220px;zoom:2}
    .ll-pop .llx-card.llx-intro .llx-title{font-size:22px;padding-left:96px;margin-right:-4px;white-space:nowrap}
    .ll-pop .llx-card.llx-intro .llx-text b{color:#1989E2}
    @keyframes llPop{from{transform:scale(.6);opacity:0}to{transform:none;opacity:1}}
    #ll-rotate{position:fixed;inset:0;z-index:50;display:flex;flex-direction:column;
      font-family:LLQuicksand,'Nunito',sans-serif;color:#00304E;
      background:linear-gradient(#ACDCFB,#B8D8FC 25%,#C4D3FD 50%,#D8D6FF 75%,#E9DDFF);
      padding:var(--ll-top,env(safe-area-inset-top)) 0 var(--ll-bottom,env(safe-area-inset-bottom));
      transition:opacity .3s;-webkit-tap-highlight-color:transparent;user-select:none}
    #ll-rotate.out{opacity:0;pointer-events:none}
    #ll-rotate header{display:flex;align-items:center;height:48px;padding:0 20px;flex:none}
    #ll-rotate .back{width:28px;height:28px;padding:0;border:0;background:none;display:grid;place-items:center}
    #ll-rotate h1{flex:1;margin:0 28px 0 0;font-size:18px;line-height:26px;font-weight:700;color:#004571;text-align:center}
    #ll-rotate .art{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding:0 15px}
    #ll-rotate .art img{width:100%;max-width:360px;max-height:100%;object-fit:contain;
      animation:llFloat 2.6s ease-in-out infinite}
    #ll-rotate .hint{margin:0 0 24px;text-align:center;font-size:14px;line-height:21px;font-weight:500;
      color:#0075B5;animation:llBlink 1.6s ease-in-out infinite}
    /* HUD ("HUD game 4"): back, counter and settings only, no title pill. The scene videos
       take ever higher z-indexes (main.js), so after an answer they covered the HUD; it now
       stays on top through the choices, the answer films and the feedback until the result
       screen. The pause menu, the tap-to-play layer and the fader stay above it. */
    #hud .h-title{display:none!important}
    #hud{z-index:1000}
    #pause,#tapplay{z-index:1001}
    #fader{z-index:1002}
    @keyframes llFloat{50%{transform:translateY(-6px)}}
    @keyframes llBlink{50%{opacity:.45}}`;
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
    document.documentElement.style.setProperty('--ll-top', `${top}px`);
    document.documentElement.style.setProperty('--ll-bottom', `${bottom}px`);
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
    // Held sideways the stage (844×390 in Figma) fills the whole screen, bars included.
    const long = portrait ? vh : vw;
    const short = portrait ? vw : vh - top - bottom;
    const s = Math.min(long / W, short / H);
    const shift = portrait ? 0 : (top - bottom) / 2;
    const dx = portrait ? shift : 0;
    const dy = portrait ? 0 : shift;
    stage.style.transform = `translate(${-W * s / 2 + dx}px,${-H * s / 2 + dy}px) scale(${s})`;
  };
  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', () => setTimeout(fit, 300));
  fit();

  // Figma "Game 3 · Tạm dừng" (2181:8487): the HUD's back button opens the shared pause popup
  // (../shared/pause.js); the settings button keeps the game's sound settings card. The game's
  // own pause still stops the films and voice clips underneath.
  const HUD = window.LifeLabHUD;
  if (HUD && window.LifeLabPause) {
    const pauseGame = HUD.pause.bind(HUD);
    const resumeGame = HUD.resume.bind(HUD);
    HUD.pause = (settings) => {
      if (settings) { pauseGame(true); return; }
      if (HUD.paused) return;
      pauseGame(false);
      HUD.pz.classList.add('ll-hidden');
      window.LifeLabPause.open({
        resume: () => HUD.resume(),
        restart: () => { const f = document.getElementById('fader'); if (f) f.classList.add('on'); setTimeout(() => location.reload(), 380); },
        exit: () => post('back'),
      });
      // Inside the (possibly turned) viewport, so the popup stands the same way as the game.
      viewport.append(document.querySelector('.ll-pause'));
    };
    HUD.resume = () => { window.LifeLabPause.close(); resumeGame(); setTimeout(() => HUD.pz.classList.remove('ll-hidden'), 280); };
    const hide = document.createElement('style');
    hide.textContent = '#pause.ll-hidden{visibility:hidden!important}';
    document.head.append(hide);
  }

  // Rotate reminder ("Game 3" design): shown over the game's loading screen when the phone is
  // held upright. It goes away when the phone is turned sideways (motion sensor, where the web
  // view allows it), when the window itself turns landscape, or on a tap anywhere.
  if (window.innerHeight > window.innerWidth) {
    const remind = document.createElement('div');
    remind.id = 'll-rotate';
    remind.setAttribute('role', 'dialog');
    remind.setAttribute('aria-label', 'Hãy xoay ngang điện thoại để trải nghiệm game ngay nhé!');
    remind.innerHTML = `
      <header>
        <button class="back" type="button" aria-label="Quay lại bài 3">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none"><path d="M17 7l-7 7 7 7"
            stroke="#004571" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
        <h1>Bài 3: Xử lý tình huống</h1>
      </header>
      <div class="art"><img src="lifelab/rotate-art.svg" alt="" draggable="false"></div>
      <p class="hint">Chạm vào màn hình để bắt đầu</p>`;
    document.body.append(remind);
    let sideways = 0;
    const close = () => {
      if (remind.classList.contains('out')) return;
      remind.classList.add('out');
      window.removeEventListener('devicemotion', motion);
      window.removeEventListener('resize', turned);
      setTimeout(() => remind.remove(), 320);
    };
    const motion = (event) => {
      const g = event.accelerationIncludingGravity;
      if (!g || g.x == null || g.y == null) return;
      // Held sideways: gravity mostly along the phone's x axis, for about half a second.
      sideways = Math.abs(g.x) > 7 && Math.abs(g.y) < 4 ? sideways + 1 : 0;
      if (sideways > 8) close();
    };
    const turned = () => window.innerWidth > window.innerHeight && close();
    window.addEventListener('devicemotion', motion);
    window.addEventListener('resize', turned);
    remind.addEventListener('click', (event) => {
      if (event.target.closest('.back')) post('back');
      else close();
    });
  }

  // Explanation popup ("Explanation popup" design) in place of the game's start page: the
  // page's own text, mascot and "BẮT ĐẦU" button are hidden behind the blurred room, and the
  // popup's "Bắt đầu" presses that button (inside the tap, so sound and video unlock).
  // Until the game has loaded the button waits and the popup shows the progress. Everything
  // after it (intro film, Reddy's greeting, the situations) is the game's own.
  // main.js builds the start page before this file runs, so it is handled once right away too.
  const swapScreens = () => {
    const start = ui.querySelector('.scr.start:not(.ll)');
    if (start) {
      start.classList.add('ll');
      const pop = document.createElement('div');
      pop.className = 'll-pop';
      pop.setAttribute('role', 'dialog');
      pop.setAttribute('aria-label', 'Xử lý tình huống khi cháy. Xem tình huống và chọn cách xử lý ' +
        'chính xác khi xảy ra hoả hoạn nhé!');
      pop.innerHTML = '<div class="ll-card-fit"><div class="llx-card llx-intro">' +
        '<img class="llx-mascot" src="../shared/img/intro-mascot.png" alt="" draggable="false">' +
        '<h2 class="llx-title">XỬ LÝ TÌNH HUỐNG<br>KHI CHÁY</h2>' +
        '<p class="llx-text">Xem tình huống và <b>chọn cách xử lý chính xác</b> khi xảy ra hoả hoạn nhé! Bé có <b>5 mạng</b>, mỗi lần chọn sai mất 1 mạng.</p>' +
        '<button type="button" class="ll-pause-btn primary" disabled>Bắt đầu</button></div></div>' +
        '<span class="ll-load">Đang tải…</span>';
      start.append(pop);
      const go = pop.querySelector('button');
      const note = pop.querySelector('.ll-load');
      const ready = () => {
        const real = start.querySelector('.go-row .btn');
        if (!real) {
          note.textContent = start.querySelector('.load-t')?.textContent || 'Đang tải…';
          return false;
        }
        go.disabled = false;
        pop.classList.add('ready');
        return true;
      };
      if (!ready()) {
        const wait = setInterval(() => ready() && clearInterval(wait), 150);
      }
      // "HUD game mới": the HUD (back, 5 situations, settings) is already up over the popup.
      const hud = document.getElementById('hud');
      hud.classList.add('show');
      go.addEventListener('click', (event) => {
        event.stopPropagation();
        hud.classList.remove('show');
        start.querySelector('.go-row .btn')?.click();
      });
    }
    // Reddy's greeting ("Giới thiệu mascot" design): the room behind a 70% black veil instead of
    // the dark smoke, and no "Ấn để tiếp tục" line. Tapping anywhere still goes on, as before.
    const intro = ui.querySelector('.scr.intro:not(.ll)');
    const room = window.ASSETS?.intro?.bg;
    if (intro && room) {
      intro.classList.add('ll');
      const bg = document.createElement('div');
      bg.className = 'll-room';
      bg.style.backgroundImage = `url('${room}')`;
      intro.prepend(bg);
      const reddy = document.createElement('div');
      reddy.className = 'll-reddy';
      reddy.innerHTML = '<img src="lifelab/menu/mascot.png" alt="Reddy" draggable="false">';
      const say = document.createElement('p');
      say.className = 'll-say';
      say.innerHTML = 'Chào bạn, Nam đang rất cần bạn giúp đỡ. Hãy đưa ra các lựa chọn phù hợp ' +
        'để giúp Nam thoát khỏi đám cháy nhé!';
      intro.append(reddy, say);
    }
  };
  new MutationObserver(swapScreens).observe(ui, { childList: true });
  swapScreens();

  // Figma "Game 3 · HUD" (1404:4552): the game menu on the sunny balcony, shown first. It is
  // laid out on the 844 × 390 design and scaled 2× onto the stage. "Tiếp tục" opens the
  // explanation popup as before; "Bắt đầu lại" starts the game straight away (the start button
  // is pressed inside the tap, so sound and video unlock). The game keeps no saved progress.
  const menu = document.createElement('div');
  menu.id = 'll-menu';
  menu.setAttribute('role', 'dialog');
  menu.setAttribute('aria-label', 'LifeLab · Bài 3');
  menu.innerHTML = `
    <img class="m-bg" src="lifelab/menu/balcony.jpg" alt="" draggable="false">
    <img class="m-sh-boy" src="lifelab/menu/shadow-boy.svg" alt="" draggable="false">
    <img class="m-boy" src="lifelab/menu/boy.png" alt="" draggable="false">
    <img class="m-sh-mascot" src="lifelab/menu/shadow-mascot.svg" alt="" draggable="false">
    <img class="m-mascot" src="lifelab/menu/mascot.png" alt="" draggable="false">
    <img class="m-logo" src="lifelab/menu/logo.svg" alt="LifeLab" draggable="false">
    <div class="m-actions">
      <button type="button" class="ll-pause-btn primary" data-m="go">Tiếp tục</button>
      <button type="button" class="ll-pause-btn outline" data-m="again">Bắt đầu lại</button>
    </div>
    <button type="button" class="m-back" aria-label="Quay lại bài 3"><img src="lifelab/hud-back.svg" alt="" draggable="false"></button>
    <i class="m-vignette"></i>`;
  const menuCss = document.createElement('style');
  menuCss.textContent = `
    #ll-menu{position:absolute;left:0;top:0;width:844px;height:390px;transform:scale(2);transform-origin:0 0;
      z-index:1003;overflow:hidden;background:#F7FCFF;transition:opacity .3s ease}
    #ll-menu.out{opacity:0;pointer-events:none}
    #ll-menu img{position:absolute;display:block;user-select:none;-webkit-user-drag:none}
    #ll-menu .m-bg{left:-155px;top:-55px;width:1103px;height:471px;object-fit:cover}
    #ll-menu .m-sh-boy{left:561px;top:311.7px;width:103.8px;height:56.7px;transform:rotate(8.75deg)}
    #ll-menu .m-boy{left:516px;top:97px;width:160px;height:263px;transform:scaleX(-1);clip-path:inset(0 0 13.6px 0)}
    #ll-menu .m-sh-mascot{left:440.5px;top:322.5px;width:95.1px;height:45.4px}
    #ll-menu .m-mascot{left:401px;top:221px;width:138px;height:130px;animation:llMenuBob 2.6s ease-in-out infinite}
    #ll-menu .m-logo{left:113px;top:48px;width:317px;height:119px}
    #ll-menu .m-actions{position:absolute;left:165px;top:213px;width:185px;display:flex;flex-direction:column;gap:12px}
    #ll-menu .ll-pause-btn{height:48px;font-size:22px;line-height:28px;border-radius:24px;padding:0 24px 3px}
    #ll-menu .m-back{position:absolute;left:48px;top:20px;width:32px;height:33px;padding:0;border:0;background:none;cursor:pointer}
    #ll-menu .m-back img{position:static;width:100%;height:100%}
    #ll-menu .m-vignette{position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 40px 24px rgba(0,0,0,.19)}
    @keyframes llMenuBob{0%,100%{transform:none}50%{transform:translateY(-4px)}}`;
  document.head.append(menuCss);
  stage.append(menu);
  const closeMenu = () => { menu.classList.add('out'); setTimeout(() => menu.remove(), 320); };
  menu.querySelector('.m-back').addEventListener('click', (event) => { event.stopPropagation(); post('back'); });
  menu.querySelector('[data-m="go"]').addEventListener('click', (event) => { event.stopPropagation(); closeMenu(); });
  menu.querySelector('[data-m="again"]').addEventListener('click', (event) => {
    event.stopPropagation();
    closeMenu();
    const go = ui.querySelector('.ll-pop button');
    if (go && !go.disabled) go.click();
  });

  // The end popup (shared/end.js) stands in the turned viewport like the pause popup, over the
  // game's own result screen (kept out of sight). Its "Chơi lại" presses that screen's button,
  // so the game runs again from the intro film, without Reddy's greeting.
  if (window.LifeLabEnd) {
    window.LifeLabEnd.mount = viewport;
    window.LifeLabEnd.replay = () => {
      window.llReplay = true;
      ui.querySelector('.scr.res .rbtns .btn')?.click();
    };
    const hideResult = document.createElement('style');
    hideResult.textContent = '.scr.res{visibility:hidden!important}';
    document.head.append(hideResult);
  }

  // The result screen appears after the outro, or as soon as the five lives are gone.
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
    post('result', {
      won: screen.dataset.won === 'true',
      mistakes: Number(screen.dataset.mistakes) || 0,
      done: Number(screen.dataset.done) || 0,
      total: 5,
      elapsed: (Date.now() - started) / 1000,
    });
  }).observe(ui, { childList: true });
})();
