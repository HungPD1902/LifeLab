// LifeLab adapter: connects the standalone game 1 build to the app's lesson flow.
// The game itself stays byte-for-byte identical to the published build.
(() => {
  'use strict';
  const app = window.LearningApp;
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

  fitSafeArea();
  keepObjectLiftSize();
  tapThroughHint();
  labelLastLesson();
  labelBelowObject();
  setupSmoothZoom();

  // Report each finished run; the app answers with the end popup (shared/end.js), so the
  // game's built-in result screen is not shown.
  app.showGameResult = (result) => {
    post('result', {
      won: Boolean(result.won),
      stars: result.stars,
      mistakes: result.mistakes,
      left: result.seconds,
      elapsed: Math.round(result.elapsed),
    });
  };

  // "Chơi lại" on the end popup (shared/end.js): a new run with no intro popup or tutorial.
  if (window.LifeLabEnd) window.LifeLabEnd.replay = () => { window.llReplay = true; app.startGame(); };

  // portrait.css pins the zoomed room to a fixed 1.6× scale with a transition and
  // hides the camera's overflow, so pinch values above that are ignored and a
  // zoomed room cannot be panned. Zoom and pan are driven with a transform instead,
  // with the feel of a photo viewer: pinch around the fingers, drag with momentum,
  // soft edges that spring back, double-tap to zoom where you tap, and a button
  // that shows zoom exists and brings the whole room back.
  // game.js declares roomZoom, state and the click guards at the top level.
  function setupSmoothZoom() {
    const camera = document.getElementById('camera');
    const scene = document.getElementById('scene');
    const art = document.querySelector('.scene-art');
    if (!camera || !art) return;
    const MIN = 1, MAX = 5, TAP_ZOOM = 2.4, EDGE = 24;
    // Children of 7-10 only tap (and drag): there is no zoom by hand. The run opens on the whole
    // room for 3 s, then zooms in until the room fills the screen's height, and every room keeps
    // that zoom.
    let lockZoom = 0;
    const fitZoom = () => Math.max(MIN, Math.min(MAX, camera.clientHeight / art.offsetHeight));
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let panX = 0, panY = 0, applied = roomZoom, glide = 0, lastPinchCenter = null;
    camera.style.setProperty('touch-action', 'none', 'important');
    art.style.setProperty('will-change', 'transform');

    const center = () => {
      const r = camera.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    };
    const limits = (zoom = roomZoom) => ({
      x: Math.max(0, (art.offsetWidth * zoom - camera.clientWidth) / 2 + EDGE),
      y: Math.max(0, (art.offsetHeight * zoom - camera.clientHeight) / 2 + EDGE),
    });
    const clampPan = () => {
      const m = limits();
      panX = roomZoom <= MIN ? 0 : Math.max(-m.x, Math.min(m.x, panX));
      panY = roomZoom <= MIN ? 0 : Math.max(-m.y, Math.min(m.y, panY));
    };
    // Past an edge the room follows the finger with growing resistance.
    const rubber = (value, max) => {
      const over = Math.abs(value) - max;
      if (over <= 0) return value;
      return Math.sign(value) * (max + (1 - 1 / (over / 160 + 1)) * 80);
    };
    // Pinching past the limits keeps responding a little, then springs back.
    const softZoom = (value) =>
      value > MAX ? MAX + 0.6 * (1 - MAX / value)
        : value < MIN ? MIN - 0.3 * (1 - value / MIN)
          : value;
    const render = (animate, ease = '.3s cubic-bezier(.2,.8,.2,1)') => {
      scene.classList.toggle('zoomed', roomZoom > MIN);
      art.style.setProperty(
        'transition',
        animate && !reduced.matches ? `transform ${ease}` : 'none',
        'important',
      );
      art.style.setProperty('transform', `translate(-50%,-50%) translate(${panX}px,${panY}px) scale(${roomZoom})`, 'important');
      applied = roomZoom;
      camera.scrollLeft = 0;
      camera.scrollTop = 0;
      updateButton();
    };
    const apply = (animate, ease) => {
      const target = Math.max(MIN, Math.min(MAX, roomZoom));
      if (target !== roomZoom) {
        // Spring back from an overshooting pinch around where the fingers were.
        const c = center(), g = lastPinchCenter ?? c, px = g.x - c.x, py = g.y - c.y;
        panX = px - (px - panX) * target / roomZoom;
        panY = py - (py - panY) * target / roomZoom;
        roomZoom = target;
      }
      clampPan();
      render(animate, ease);
    };
    const stopGlide = () => { cancelAnimationFrame(glide); glide = 0; };
    // Keep the point under (x, y) fixed while the scale changes.
    const zoomAt = (value, x, y, animate) => {
      stopGlide();
      const c = center(), px = x - c.x, py = y - c.y, next = Math.max(MIN, Math.min(MAX, value));
      panX = px - (px - panX) * next / roomZoom;
      panY = py - (py - panY) * next / roomZoom;
      roomZoom = next;
      apply(animate);
    };
    // Double-tap / the zoom button: in towards a point, or back to the whole room.
    const toggleAt = () => {};
    window.setRoomZoom = (value, x, y) => {
      const c = center();
      zoomAt(value, x ?? c.x, y ?? c.y, x === undefined);
    };
    window.zoomRoom = (value) => {
      if (!lockZoom) { window.setRoomZoom(value ? TAP_ZOOM : MIN); window.centerCamera(); return; }
      stopGlide(); roomZoom = lockZoom; panX = 0; panY = 0; apply(true);
    };
    // The opening: the whole room for 3 s, then the zoom in (1.1 s), then go on.
    window.llOpenZoom = (next) => {
      stopGlide(); roomZoom = MIN; panX = 0; panY = 0; apply(false);
      setTimeout(() => {
        lockZoom = fitZoom(); roomZoom = lockZoom;
        apply(true, '1.1s cubic-bezier(.45,0,.2,1)');
        setTimeout(next, reduced.matches ? 0 : 1150);
      }, 3000);
    };
    window.centerCamera = () => {
      stopGlide();
      // renderRoom resets roomZoom for a new room: jump there instead of animating
      // the previous room's zoom onto the new picture.
      const animate = applied === roomZoom;
      panX = 0;
      panY = 0;
      apply(animate);
      const tip = document.querySelector('.camera-tip');
      if (tip) tip.textContent = '←  Di chuyển để khám phá ngôi nhà  →';
    };
    // The camera itself never scrolls; anything that tries is undone.
    camera.addEventListener('scroll', () => {
      if (camera.scrollLeft || camera.scrollTop) { camera.scrollLeft = 0; camera.scrollTop = 0; }
    });
    // A hint zooms in on its region (game.js tried to scroll there).
    const hint = document.getElementById('hint-region');
    new MutationObserver(() => {
      if (hint.hidden) return;
      stopGlide();
      roomZoom = Math.max(roomZoom, TAP_ZOOM);
      panX = -(hint.offsetLeft + hint.offsetWidth / 2 - art.offsetWidth / 2) * roomZoom;
      panY = -(hint.offsetTop + hint.offsetHeight / 2 - art.offsetHeight / 2) * roomZoom;
      apply(true);
    }).observe(hint, { attributes: true, attributeFilter: ['hidden'] });

    // Zoom button under the hint button: + while showing the whole room, − when zoomed.
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'lifelab-zoom';
    const tools = document.querySelector('.game-tools') ?? scene;
    tools.parentElement.insertBefore(button, tools.nextSibling);
    const style = document.createElement('style');
    style.textContent = `body .app .scene .lifelab-zoom{position:absolute;left:16px;top:calc(252px + var(--lifelab-safe-top, 0px));z-index:4;width:44px;height:44px;padding:0;border-radius:50%;background:#fff;border:1.8px solid #0f5b99;box-shadow:0 2px 0 #0f5b99;display:grid;place-items:center;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
body .app .scene .lifelab-zoom{display:none!important}
body .app .scene .lifelab-zoom:active{transform:translateY(2px);box-shadow:none}
body .app .scene .lifelab-zoom:disabled{opacity:.45;cursor:default}
body .app .scene .lifelab-zoom svg{width:24px;height:24px;fill:none;stroke:#0f5b99;stroke-width:2.2;stroke-linecap:round}`;
    document.head.append(style);
    const glass = (minus) =>
      `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 20 20M8 10.5h5${minus ? '' : 'M10.5 8v5'}"/></svg>`;
    function updateButton() {
      const zoomed = roomZoom > MIN + 0.05;
      if (button.dataset.zoomed === String(zoomed)) return;
      button.dataset.zoomed = String(zoomed);
      button.innerHTML = glass(zoomed);
      button.setAttribute('aria-label', zoomed ? 'Thu nhỏ, xem toàn bộ phòng' : 'Phóng to để quan sát kỹ');
    }
    const syncEnabled = () => { button.disabled = state !== 'search'; };
    new MutationObserver(syncEnabled).observe(document.getElementById('pause'), { attributes: true, attributeFilter: ['disabled'] });
    syncEnabled();
    button.addEventListener('click', (event) => {
      event.stopPropagation();
      if (state !== 'search') return;
      const c = center();
      toggleAt(c.x, c.y);
    });


    // Momentum after a drag, then spring back inside the edges.
    const coast = (vx, vy) => {
      stopGlide();
      if (reduced.matches || Math.hypot(vx, vy) < 0.15) { apply(true); return; }
      let last = performance.now();
      const step = (now) => {
        const dt = Math.min(32, now - last);
        last = now;
        panX += vx * dt;
        panY += vy * dt;
        const decay = Math.pow(0.94, dt / 16);
        vx *= decay;
        vy *= decay;
        const m = limits();
        // Leaving the room slows down hard, like hitting the soft edge.
        if (Math.abs(panX) > m.x) vx *= 0.6;
        if (Math.abs(panY) > m.y) vy *= 0.6;
        render(false);
        if (Math.hypot(vx, vy) > 0.02) glide = requestAnimationFrame(step);
        else { glide = 0; apply(true); }
      };
      glide = requestAnimationFrame(step);
    };
    // One pointer pans, two pointers pinch (and pan with their midpoint).
    const pointers = new Map();
    let gesture = null, samples = [], lastTap = null;
    const inCamera = (event) => camera.contains(event.target);
    const begin = () => {
      const pts = [...pointers.values()];
      if (pts.length >= 2) {
        const [a, b] = pts, c = center();
        const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        gesture = {
          pinch: true, moved: true, zoom: roomZoom,
          distance: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
          ux: (mx - c.x - panX) / roomZoom, uy: (my - c.y - panY) / roomZoom,
        };
        ignoreCameraClick = true;
        ignoreTouchClick = true;
      } else if (pts.length === 1) {
        gesture = { pinch: false, moved: gesture?.moved ?? false, x: pts[0].x, y: pts[0].y, panX, panY };
        samples = [];
      } else gesture = null;
    };
    const swallow = (event) => { event.stopImmediatePropagation(); };
    window.addEventListener('pointerdown', (event) => {
      if (!inCamera(event) || state !== 'search' || (event.pointerType === 'mouse' && event.button !== 0)) return;
      swallow(event);
      if (pointers.size) return;   // a second finger does nothing (no pinch)
      stopGlide();
      if (!pointers.size) { ignoreCameraClick = false; ignoreTouchClick = false; gesture = null; lastPinchCenter = null; }
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      begin();
    }, true);
    window.addEventListener('pointermove', (event) => {
      if (!pointers.has(event.pointerId)) return;
      swallow(event);
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (!gesture || state !== 'search') return;
      if (gesture.pinch) {
        const [a, b] = [...pointers.values()], c = center();
        const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        lastPinchCenter = { x: mx, y: my };
        roomZoom = softZoom(gesture.zoom * Math.hypot(a.x - b.x, a.y - b.y) / gesture.distance);
        panX = mx - c.x - gesture.ux * roomZoom;
        panY = my - c.y - gesture.uy * roomZoom;
        render(false);
        return;
      }
      const dx = event.clientX - gesture.x, dy = event.clientY - gesture.y;
      if (!gesture.moved && Math.hypot(dx, dy) > 8) {
        gesture.moved = true;
        // Start from where the finger is now, so the room does not jump by the threshold.
        gesture.x = event.clientX;
        gesture.y = event.clientY;
        camera.classList.add('dragging');
        return;
      }
      if (gesture.moved && roomZoom > MIN) {
        const m = limits();
        panX = rubber(gesture.panX + dx, m.x);
        panY = rubber(gesture.panY + dy, m.y);
        samples.push({ t: event.timeStamp, x: event.clientX, y: event.clientY });
        while (samples.length > 2 && event.timeStamp - samples[0].t > 90) samples.shift();
        render(false);
      }
    }, true);
    const end = (event) => {
      if (!pointers.has(event.pointerId)) return;
      swallow(event);
      pointers.delete(event.pointerId);
      const wasPinch = gesture?.pinch;
      const moved = gesture?.moved || event.type === 'pointercancel';
      if (moved) { ignoreCameraClick = true; ignoreTouchClick = event.pointerType !== 'mouse'; }
      if (pointers.size) {
        // Lifting one finger of a pinch continues as a pan from where it is.
        begin();
        if (gesture) gesture.moved = true;
        return;
      }
      camera.classList.remove('dragging');
      if (wasPinch) { gesture = null; apply(true); return; }
      if (moved && gesture) {
        const first = samples[0], last = samples.at(-1);
        const dt = first && last ? last.t - first.t : 0;
        gesture = null;
        if (dt > 0 && event.timeStamp - last.t < 60) coast((last.x - first.x) / dt, (last.y - first.y) / dt);
        else apply(true);
        return;
      }
      gesture = null;
      // A quick second tap off the objects toggles zoom at that spot.
      if (event.pointerType !== 'mouse' && !event.target.closest?.('.object')) {
        const now = event.timeStamp;
        if (lastTap && now - lastTap.t < 320 && Math.hypot(event.clientX - lastTap.x, event.clientY - lastTap.y) < 40) {
          lastTap = null;
          touchToggled = now;
          toggleAt(event.clientX, event.clientY);
        } else lastTap = { t: now, x: event.clientX, y: event.clientY };
      } else lastTap = null;
    };
    let touchToggled = -1e9;
    window.addEventListener('pointerup', end, true);
    window.addEventListener('pointercancel', end, true);
    // Mouse double-click: same as double-tap, at the cursor (game.js zoomed to the middle).
    window.addEventListener('dblclick', (event) => {
      if (!inCamera(event)) return;
      event.stopImmediatePropagation();
      event.preventDefault();
      if (state !== 'search' || event.target.closest('.object') || event.timeStamp - touchToggled < 600) return;
      toggleAt(event.clientX, event.clientY);
    }, true);
    // game.js's own two-finger touch handlers would fight this one, and the
    // browser must not zoom the whole page.
    for (const type of ['touchstart', 'touchmove']) {
      window.addEventListener(type, (event) => {
        if (!inCamera(event)) return;
        event.stopImmediatePropagation();
        if (event.touches.length > 1) event.preventDefault();
      }, { capture: true, passive: false });
    }
    for (const type of ['gesturestart', 'gesturechange']) {
      document.addEventListener(type, (event) => event.preventDefault(), { passive: false });
    }
    // Wheel and trackpad pinch: game.js zooms at the cursor through setRoomZoom.
    apply(false);
  }
  // On iOS the app shows the game full screen; its web view reports 0 to CSS
  // env(safe-area-inset-*), so the app passes the insets in (window.lifelabSafeArea). Each rule
  // of the game that keeps clear of the status bar / home indicator is repeated right after its
  // stylesheet with those numbers, so the cascade stays the same.
  function fitSafeArea() {
    // The app passes them in the address (?safe=top,bottom) or as window.lifelabSafeArea.
    const safe = new URLSearchParams(location.search).get('safe');
    const insets = window.lifelabSafeArea ||
      (safe ? { top: Number(safe.split(',')[0]) || 0, bottom: Number(safe.split(',')[1]) || 0 } : null);
    if (!insets || !(insets.top || insets.bottom)) return;
    const top = `${insets.top}px`;
    const bottom = `${insets.bottom}px`;
    // The zoom button (setupSmoothZoom) sits under the hint button, so it moves down with it.
    document.documentElement.style.setProperty('--lifelab-safe-top', top);
    const rules = {
      'mobile.css':
        '.hud{top:max(18px,TOP)}.game-tools{bottom:max(24px,BOTTOM)}' +
        '.scene .hint-button{bottom:max(24px,BOTTOM)}' +
        '.scene-footer{bottom:max(112px,calc(BOTTOM + 90px))}' +
        '.scene-toast{bottom:max(195px,calc(BOTTOM + 180px))}',
      'screens.css':
        '.learn-header{padding-top:max(12px,TOP)}' +
        '.learn-bottom{padding-bottom:max(10px,BOTTOM)}' +
        '.learn-actions{padding-bottom:max(22px,BOTTOM)}',
      'game-polish.css':
        '.scene .compact-hud{top:max(14px,TOP)}' +
        '.app .scene #hint{top:max(103px,calc(TOP + 92px))}' +
        '.scene .game-tools{top:max(165px,calc(TOP + 154px))}',
      // The portrait layout pins the HUD and tools to the very top and the footer to the bottom
      // (positions from hud-design.css, which comes after portrait.css).
      'hud-design.css':
        'body .app .scene .compact-hud{top:TOP!important}' +
        'body .app .scene .game-tools{top:calc(126px + TOP)!important}' +
        'body .app .scene #hint{top:calc(192px + TOP)!important}' +
        'body .app .scene .scene-footer{bottom:calc(8px + BOTTOM)!important}',
    };
    for (const [href, css] of Object.entries(rules)) {
      const style = document.createElement('style');
      style.textContent = css.replaceAll('TOP', top).replaceAll('BOTTOM', bottom);
      const link = document.querySelector(`link[href="${href}"]`);
      if (link) link.after(style);
      else document.head.append(style);
    }
  }
  // Tapping a harmless object lifts its sprite at the object's size (inline %), but
  // portrait.css forces every image directly in .scene-art to the full room width with
  // !important, so the sprite flew up huge. Re-apply its own size with priority.
  function keepObjectLiftSize() {
    const art = document.querySelector('.scene-art');
    if (!art) return;
    new MutationObserver((records) => {
      for (const record of records)
        for (const node of record.addedNodes) {
          if (!(node instanceof HTMLImageElement) || !node.classList.contains('normal-object-lift')) continue;
          for (const prop of ['width', 'height']) node.style.setProperty(prop, node.style[prop], 'important');
        }
    }).observe(art, { childList: true });
  }
  // While a hint spotlight is showing (3 s) the game ignored every tap, and the hinted object
  // can be as thin as a cable, so a child tapping the highlighted spot got no response. Any
  // tap inside the spotlight now ends the hint and finds the hinted hazard.
  function tapThroughHint() {
    const scene = document.getElementById('scene');
    const region = document.getElementById('hint-region');
    if (!scene || !region) return;
    scene.addEventListener('click', (event) => {
      if (state !== 'hint' || region.hidden) return;
      const box = region.getBoundingClientRect();
      const inside = event.clientX >= box.left && event.clientX <= box.right &&
        event.clientY >= box.top && event.clientY <= box.bottom;
      if (!inside) return;
      const hazard = roomHazards().find((item) => !found.has(item.id));
      const target = hazard && document.querySelector(`#objects .object[data-id="${hazard.id}"]`);
      if (!target) return;
      event.preventDefault();
      event.stopPropagation();
      setState('search');
      target.click();
    }, true);
  }
  // The lesson card after the last hazard still said "Tiếp tục tìm" (keep searching) although
  // there is nothing left to find and the button ends the game; say where it goes.
  function labelLastLesson() {
    const overlay = document.getElementById('overlay');
    if (!overlay) return;
    new MutationObserver(() => {
      const button = document.getElementById('skip-lesson');
      if (!button || found.size < CONFIG.hazards.length) return;
      const label = button.querySelector('.lesson-skip-label') ?? button;
      if (label.textContent === 'Xem kết quả') return;
      label.textContent = 'Xem kết quả';
      button.setAttribute('aria-label', 'Xem kết quả');
    }).observe(overlay, { childList: true, subtree: true });
  }
  // A wrong tap floats "−5s" up from the object, right where the game puts its
  // "… · Chưa phải nguy cơ" label, so the penalty was hidden. Show the label under the object.
  function labelBelowObject() {
    const show = showObjectFeedback;
    showObjectFeedback = (item) => {
      show(item);
      const label = activeObjectFeedback?.nodes?.[2];
      const object = document.querySelector(`#objects [data-id="${item.id}"]`);
      if (!label || !object) return;
      const scene = document.getElementById('scene').getBoundingClientRect();
      const target = object.getBoundingClientRect();
      const below = target.bottom - scene.top + 12;
      label.style.top = `${Math.max(82, Math.min(scene.height - label.offsetHeight - 20, below))}px`;
    };
    // The lifted sprite is drawn above the objects layer, so it covered the "−5s" too; move the
    // marker into the room art (same box as the objects layer) above the sprite.
    const objects = document.getElementById('objects');
    const art = document.querySelector('.scene-art');
    if (!objects || !art) return;
    // game.js puts the "−5s" at the object's top-left corner, so the red badge covered the
    // object. Centre it over the object instead (the observer below sets its offset).
    const penalize0 = window.penalize;
    window.penalize = (event, item) => {
      penalize0(event, item);
      const marker = [...objects.querySelectorAll('.penalty')].at(-1);
      if (!marker) return;
      const [x, y, w, h] = item.bounds;
      marker.style.left = `${x + w / 2}%`;
      if (y < 12) {
        marker.style.top = `${y + h}%`;
        marker.dataset.below = '1';
      }
    };
    new MutationObserver((records) => {
      for (const record of records)
        for (const node of record.addedNodes)
          if (node instanceof HTMLElement && node.classList.contains('penalty')) {
            node.style.zIndex = '6';
            // The room art is scaled by the zoom; keep the red "−5s" badge (hud-design.css) 44px.
            const size = 44 / Math.max(1, roomZoom);
            const gap = 6 / Math.max(1, roomZoom);
            // Above the object (penalize() below), or under it when the object is at the top.
            const top = node.dataset.below ? gap : -size - gap;
            for (const [prop, value] of [['width', `${size}px`], ['height', `${size}px`],
              ['margin', `${top}px 0 0 ${-size / 2}px`]])
              node.style.setProperty(prop, value, 'important');
            art.append(node);
          }
    }).observe(objects, { childList: true });
  }
})();
