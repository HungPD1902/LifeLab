(() => {
  const questionTime = 77;
  const continuationTime = 81;
  const video = document.getElementById('story');
  const question = document.getElementById('question');
  const cover = document.getElementById('cover');
  const play = document.getElementById('play');
  const playIcon = document.getElementById('play-icon');
  const playLabel = document.getElementById('play-label');
  const pause = document.getElementById('pause');
  const status = document.getElementById('status');
  const dialogue = document.getElementById('dialogue');
  const dialogueText = document.getElementById('dialogue-text');
  const speaker = document.getElementById('speaker');
  const conversation = document.getElementById('conversation');
  const mother = document.getElementById('portrait-mother');
  const nam = document.getElementById('portrait-nam');
  const expression = document.getElementById('nam-expression');
  const expressionContext = expression.getContext('2d');
  const expressionSheet = new Image();
  expressionSheet.src = 'assets/nam-expressions.webp';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const icons = '../gamedoan/assets/design-system/';
  const onboarding = document.getElementById('onboarding');
  const rotateGuide = document.getElementById('rotate-guide');
  const loading = document.getElementById('loading-screen');
  const loadingProgress = document.getElementById('loading-progress');
  const loadingTrack = loadingProgress.parentElement;
  const loadingError = document.getElementById('loading-error');
  const retryLoad = document.getElementById('retry-load');
  const gameContent = document.getElementById('game-content');
  const pauseMenu = document.getElementById('pause-menu');
  const settingsMenu = document.getElementById('settings-menu');
  const muteToggle = document.getElementById('mute-toggle');
  const muteIcon = document.getElementById('mute-icon');
  const audioPath = '../gamedoan/assets/audio/';
  const menuMusic = new Audio(`${audioPath}boba-date.mp3`);
  const effect = new Audio(`${audioPath}pop.mp3`);
  const sliders = ['music', 'effects', 'voice'].map((name) => ({
    name,
    input: document.getElementById(`${name}-volume`),
    output: document.getElementById(`${name}-value`),
  }));
  const audioSettings = { music: 30, effects: 50, voice: 100, muted: false };
  const audioKey = 'thoat-nan-audio';
  menuMusic.loop = true;
  // The speaker changes in the source picture are distinct from the audio cues.
  const portraitCuts = [16, 17.667, 22.3, 25.133, 30.5, 31.7, 35.433, 37.667, 39.8];
  const halfFade = 0.16;
  // Source frame ranges at 30 fps, packed consecutively in the expression sheet.
  const namTakes = [[480, 530], [669, 754], [915, 951], [1063, 1130], [1194, 1289]];
  const lines = [
    { start: 14.05, spokenUntil: 15.82, end: 16.06, speaker: 'Mẹ Lan', text: 'Nam ơi, mẹ có chút việc phải ra ngoài một lát.' },
    { start: 16.10, spokenUntil: 17.44, end: 17.80, speaker: 'Nam', text: 'Dạ, mẹ đi đâu thế ạ?' },
    { start: 17.82, spokenUntil: 20.00, end: 20.40, speaker: 'Mẹ Lan', text: 'Mẹ có chút việc thôi, mẹ sẽ về sớm.' },
    { start: 20.42, spokenUntil: 22.06, end: 22.44, speaker: 'Mẹ Lan', text: 'Con ở nhà xem TV ngoan nhé.' },
    { start: 22.46, spokenUntil: 24.82, end: 25.20, speaker: 'Nam', text: 'Vâng, thế con xem thêm một tập hoạt hình nữa nhé mẹ.' },
    { start: 25.22, spokenUntil: 27.24, end: 27.72, speaker: 'Mẹ Lan', text: 'Ừ, nhưng nhớ lời mẹ dặn này.' },
    { start: 27.74, spokenUntil: 30.28, end: 30.54, speaker: 'Mẹ Lan', text: 'Có ai bấm chuông thì con không được tự ý mở cửa đâu nhé.' },
    { start: 30.56, spokenUntil: 31.52, end: 31.92, speaker: 'Nam', text: 'Dạ, con biết rồi ạ.' },
    { start: 31.94, spokenUntil: 35.14, end: 35.44, speaker: 'Mẹ Lan', text: 'Nhất là người lạ. Có chuyện gì thì gọi cho mẹ ngay, nhớ chưa?' },
    { start: 35.46, spokenUntil: 37.42, end: 37.80, speaker: 'Nam', text: 'Dạ, con nhớ rồi, mẹ cứ yên tâm ạ.' },
    { start: 37.82, spokenUntil: 39.20, end: 39.26, speaker: 'Mẹ Lan', text: 'Ngoan lắm, mẹ đi đây.' },
    { start: 39.30, spokenUntil: 42.55, end: 42.76, speaker: 'Nam', text: 'Con chào mẹ! Lúc về mẹ nhớ mua bim bim cho con nha mẹ.' },
    { start: 64.45, spokenUntil: 66.92, end: 67.58, speaker: 'KyKy', text: 'Ôi không, có khói đang lọt vào nhà rồi!' },
    { start: 67.63, spokenUntil: 70.03, end: 70.45, speaker: 'KyKy', text: 'Nam đang ở nhà một mình và chưa biết phải làm gì.' },
    { start: 70.47, spokenUntil: 74.16, end: 74.36, speaker: 'KyKy', text: 'Các bạn ơi, hãy cùng KyKy giúp Nam đưa ra những lựa chọn đúng đắn' },
    { start: 74.37, spokenUntil: 76.20, end: 76.53, speaker: 'KyKy', text: 'để vượt qua tình huống nguy hiểm này nhé!' },
    { start: 76.55, spokenUntil: 76.98, end: 77, speaker: 'KyKy', text: 'Cùng bắt đầu nào!' },
  ];

  let phase = 'ready';
  let frameRequest;
  let loadingGame = false;
  let loadingStarted = 0;
  let resumeAfterSettings = false;
  let drawnExpression = -1;

  function applyAudioSettings() {
    for (const { name, input, output } of sliders) {
      input.value = audioSettings[name];
      output.textContent = `${input.value}%`;
    }
    menuMusic.volume = audioSettings.music / 100;
    effect.volume = audioSettings.effects / 100;
    video.volume = audioSettings.voice / 100;
    video.muted = menuMusic.muted = effect.muted = audioSettings.muted;
    muteIcon.src = `${icons}${audioSettings.muted ? 'mute' : 'volume'}.svg`;
    muteToggle.setAttribute('aria-pressed', audioSettings.muted);
    muteToggle.setAttribute('aria-label', audioSettings.muted ? 'Bật âm thanh' : 'Tắt âm thanh');
  }

  try {
    const saved = JSON.parse(localStorage.getItem(audioKey) || '{}');
    for (const { name } of sliders) {
      if (Number.isFinite(saved?.[name])) audioSettings[name] = Math.min(100, Math.max(0, saved[name]));
    }
    audioSettings.muted = saved?.muted === true;
  } catch { /* Local storage can be unavailable when the game is opened from a file. */ }
  applyAudioSettings();

  function saveAudioSettings() {
    applyAudioSettings();
    try {
      localStorage.setItem(audioKey, JSON.stringify(audioSettings));
    } catch { /* Keep the current settings in memory. */ }
  }

  function playEffect() {
    effect.currentTime = 0;
    effect.play().catch(() => {});
  }

  for (const { name, input } of sliders) {
    input.addEventListener('input', () => {
      audioSettings[name] = Number(input.value);
      saveAudioSettings();
    });
    if (name === 'effects') input.addEventListener('change', playEffect);
  }
  muteToggle.addEventListener('click', () => {
    audioSettings.muted = !audioSettings.muted;
    saveAudioSettings();
  });

  function setLoadingProgress(progress) {
    loadingProgress.value = Math.round(progress * 100);
    loadingTrack.style.setProperty('--loading-position', progress);
  }

  function advanceLoading(now) {
    if (!loadingGame) return;
    const duration = reducedMotion.matches ? 500 : 2800;
    const elapsed = Math.max(0, now - loadingStarted);
    const progress = Math.min(1, elapsed / duration);
    const ready = video.readyState >= HTMLMediaElement.HAVE_METADATA;
    if (!ready && elapsed > 15000) {
      showLoadError();
      return;
    }
    setLoadingProgress(ready ? progress : Math.min(progress, 0.9));
    if (progress < 1 || !ready) {
      requestAnimationFrame(advanceLoading);
      return;
    }

    loadingGame = false;
    window.setTimeout(() => {
      onboarding.hidden = true;
      gameContent.hidden = false;
      startStory();
      pause.focus();
    }, 180);
  }

  function showLoadError() {
    loadingGame = false;
    loadingError.textContent = 'Chưa tải được video. Hãy kiểm tra tệp video và thử lại.';
    loadingError.hidden = false;
    retryLoad.hidden = false;
  }

  function loadGame(retry = false) {
    if (loadingGame) return;
    loadingGame = true;
    rotateGuide.hidden = true;
    loading.hidden = false;
    loadingError.hidden = true;
    retryLoad.hidden = true;
    loadingStarted = performance.now();
    setLoadingProgress(0);
    menuMusic.play().catch(() => {});
    playEffect();
    if (retry) video.load();
    else if (video.error) showLoadError();
    if (loadingGame) requestAnimationFrame(advanceLoading);
  }

  rotateGuide.querySelector('.phone-outline').addEventListener('animationend', () => {
    rotateGuide.classList.add('motion-complete');
  });
  document.getElementById('load-game').addEventListener('click', () => loadGame());
  retryLoad.addEventListener('click', () => loadGame(true));

  function renderNamExpression(time) {
    if (!expressionContext || !expressionSheet.naturalWidth) return;
    const sourceFrame = Math.floor(time * 30);
    let offset = 0;
    for (const [start, end] of namTakes) {
      if (sourceFrame >= start - 5 && sourceFrame < end + 5) {
        const index = offset + Math.min(end - 1, Math.max(start, sourceFrame)) - start;
        if (index !== drawnExpression) {
          const { width, height } = expression;
          expressionContext.clearRect(0, 0, width, height);
          expressionContext.drawImage(expressionSheet, (index % 10) * width,
            Math.floor(index / 10) * height, width, height, 0, 0, width, height);
          drawnExpression = index;
        }
        return;
      }
      offset += end - start;
    }
  }

  function renderConversation(time) {
    const active = phase === 'intro' && time >= 13.133 && time < 42.967;
    conversation.hidden = !active;
    dialogue.classList.toggle('family-dialogue', active);
    if (!active) return null;

    let namOpacity = 0;
    for (const [index, cut] of portraitCuts.entries()) {
      const start = reducedMotion.matches ? cut : cut - halfFade;
      if (time < start) break;
      const progress = reducedMotion.matches ? 1 : Math.min(1, (time - start) / (2 * halfFade));
      namOpacity = index % 2 === 0 ? progress : 1 - progress;
    }
    mother.style.opacity = (1 - namOpacity).toFixed(3);
    nam.style.opacity = namOpacity.toFixed(3);
    if (namOpacity > 0) renderNamExpression(time);
    return namOpacity >= 0.5 ? 'Nam' : 'Mẹ Lan';
  }

  function renderDialogue(time) {
    const portraitSpeaker = renderConversation(time);
    const line = phase === 'intro' && lines.find((cue) => time >= cue.start && time < cue.end);
    dialogue.hidden = !line && !portraitSpeaker;
    const name = line?.speaker || portraitSpeaker || '';
    if (speaker.textContent !== name) speaker.textContent = name;
    if (!line && dialogueText.textContent) dialogueText.textContent = '';
    if (!line) return;

    const progress = Math.min(1, (time - line.start) / (line.spokenUntil - line.start));
    const count = reducedMotion.matches ? line.text.length : Math.max(1, Math.floor(line.text.length * progress));
    const text = line.text.slice(0, count);
    if (dialogueText.textContent !== text) dialogueText.textContent = text;
  }

  function showPlayback() {
    menuMusic.pause();
    cover.hidden = true;
    pause.hidden = false;
    status.hidden = true;
    video.play().catch((error) => {
      if (error.name !== 'AbortError') {
        showCover('Phát tiếp');
        status.textContent = 'Không phát được video. Hãy bấm Phát tiếp để thử lại.';
        status.hidden = false;
      }
    });
  }

  function showCover(label, icon = 'play') {
    playLabel.textContent = label;
    playIcon.src = `${icons}${icon}.svg`;
    cover.hidden = false;
    pause.hidden = true;
  }

  function checkQuestionTime(time) {
    if (phase !== 'intro' || time < questionTime) return;

    phase = 'question';
    video.pause();
    video.currentTime = questionTime;
    pause.hidden = true;
    cover.hidden = true;
    renderDialogue(time);
    question.hidden = false;
    document.getElementById('prompt').focus();
  }

  function watchIntro() {
    if (phase !== 'intro' || frameRequest !== undefined || !video.requestVideoFrameCallback) return;

    frameRequest = video.requestVideoFrameCallback((_, frame) => {
      frameRequest = undefined;
      checkQuestionTime(frame.mediaTime);
      renderDialogue(video.currentTime);
      watchIntro();
    });
  }

  function syncVideo() {
    checkQuestionTime(video.currentTime);
    renderDialogue(video.currentTime);
  }

  video.addEventListener('timeupdate', syncVideo);
  video.addEventListener('seeked', syncVideo);
  video.addEventListener('playing', watchIntro);
  video.addEventListener('pause', () => {
    if (frameRequest !== undefined) {
      video.cancelVideoFrameCallback(frameRequest);
      frameRequest = undefined;
    }
    syncVideo();
  });
  video.addEventListener('ended', () => {
    phase = 'ended';
    showCover('Xem lại', 'retry');
    play.focus();
  });
  video.addEventListener('error', () => {
    if (loadingGame) showLoadError();
    status.textContent = 'Không tải được video. Kiểm tra tệp gameplay-demo.mp4 trong thư mục assets.';
    status.hidden = false;
  });

  function startStory() {
    video.currentTime = 0;
    phase = 'intro';
    showPlayback();
  }

  play.addEventListener('click', () => {
    if (phase === 'ended') startStory();
    else showPlayback();
  });

  pause.addEventListener('click', () => {
    video.pause();
    if (phase === 'question') return;
    pauseMenu.showModal();
  });

  function resumeGame() {
    pauseMenu.close();
    showPlayback();
    pause.focus();
  }

  document.getElementById('resume').addEventListener('click', resumeGame);
  pauseMenu.addEventListener('cancel', (event) => {
    event.preventDefault();
    resumeGame();
  });
  document.getElementById('restart').addEventListener('click', () => {
    pauseMenu.close();
    phase = 'intro';
    question.hidden = true;
    video.currentTime = 0;
    showPlayback();
    pause.focus();
  });
  document.getElementById('exit').addEventListener('click', () => {
    pauseMenu.close();
    phase = 'ready';
    video.currentTime = 0;
    question.hidden = true;
    cover.hidden = true;
    pause.hidden = true;
    gameContent.hidden = true;
    loading.hidden = true;
    rotateGuide.classList.remove('motion-complete');
    rotateGuide.hidden = false;
    onboarding.hidden = false;
    document.getElementById('load-game').focus();
  });

  document.getElementById('open-settings').addEventListener('click', () => {
    resumeAfterSettings = !video.paused;
    if (resumeAfterSettings) video.pause();
    settingsMenu.showModal();
  });
  settingsMenu.addEventListener('close', () => {
    if (resumeAfterSettings && phase !== 'question') showPlayback();
    resumeAfterSettings = false;
  });

  const answers = question.querySelectorAll('button');
  answers.forEach((answer) => {
    answer.addEventListener('click', async () => {
      if (phase !== 'question') return;

      phase = 'answer-transition';
      answer.classList.add('is-selected');
      answers.forEach((button) => { button.disabled = true; });
      playEffect();
      video.currentTime = continuationTime;

      if (!reducedMotion.matches) {
        const fade = question.animate([{ opacity: 1 }, { opacity: 0 }], {
          delay: 170,
          duration: 240,
          easing: 'ease-in-out',
          fill: 'forwards',
        });
        await fade.finished;
        question.hidden = true;
        fade.cancel();
      } else {
        question.hidden = true;
      }

      answer.classList.remove('is-selected');
      answers.forEach((button) => { button.disabled = false; });
      phase = 'continuation';
      showPlayback();
      pause.focus();
    });
  });
})();
