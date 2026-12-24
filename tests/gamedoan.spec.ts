import { test, expect, type FrameLocator } from '@playwright/test';

const game1 = 'iframe[title="Game 1 · Truy tìm nguy cơ cháy"]';
const game2 = 'iframe[title="Game 2 · Giải cứu thoát hiểm"]';

test('game 1 opens with the new design and its back button returns to the lessons', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/lesson-1');
  await page.getByRole('button', { name: 'Bắt đầu học', exact: true }).click();
  await expect(page).toHaveURL(/\/game(?:\?|$)/);
  const game = page.frameLocator(game1);
  await expect(game.locator('#game-screen')).toBeVisible();
  await expect(game.locator('.hud-title')).toHaveText('Bài 1: Nhận biết');
  await expect(game.locator('#timer')).toHaveText('03:00');
  await game.getByRole('button', { name: /Bắt đầu/i }).click();
  await game.getByRole('button', { name: 'Quay lại', exact: true }).click();
  await game.getByRole('button', { name: 'Thoát trò chơi', exact: true }).click();
  await expect(page).toHaveURL(/skill-detail/);
  expect(errors).toEqual([]);
});

async function endGame1(game: FrameLocator, result: object) {
  // Loading the game, not a behaviour under test: allow for a busy machine.
  await expect
    .poll(() => game.locator('body').evaluate(() => 'LearningApp' in window), { timeout: 15_000 })
    .toBe(true);
  await game.locator('body').evaluate((_, r) => {
    const app = (window as unknown as { LearningApp: { showGameResult: (r: object) => void } })
      .LearningApp;
    app.showGameResult(r);
  }, result);
}

test('winning game 1 shows the end popup, whose "Tiếp tục" opens the result', async ({ page }) => {
  await page.goto('/game');
  const game = page.frameLocator(game1);
  await endGame1(game, { won: true, mistakes: 0, elapsed: 40, added: 20, coin: true, stars: 3 });
  await expect(game.getByRole('img', { name: 'Hoàn thành', exact: true })).toBeVisible();
  await game.getByRole('button', { name: 'Tiếp tục', exact: true }).click();
  await expect(page).toHaveURL(/\/result/);
  await page.getByRole('button', { name: 'Tiếp tục', exact: true }).click();
  await expect(page).toHaveURL(/skill-detail/);
});

test('the result of a game opened from the home page leads to the lessons, and they lead home', async ({
  page,
}) => {
  test.setTimeout(60000); // Two rounds, each loading the game.
  const press = (name: string) =>
    page.getByRole('button', { name, exact: true }).filter({ visible: true }).click();
  for (const way of ['Quay lại', 'Tiếp tục']) {
    await page.goto('/home');
    await press('An toàn');
    await press('An toàn khi có cháy');
    await page
      .getByRole('button', { name: /^Nhận biết - / })
      .filter({ visible: true })
      .click();
    await press('Bắt đầu học');
    const game = page.frameLocator(game1);
    await endGame1(game, { won: true, mistakes: 0, elapsed: 40, added: 20, coin: true, stars: 3 });
    await game.getByRole('button', { name: 'Tiếp tục', exact: true }).click();
    await expect(page).toHaveURL(/\/result/);
    await press(way);
    await expect(page).toHaveURL(/skill-detail/);
    await press('Quay lại');
    await expect(page).toHaveURL(/\/home$/);
  }
});

test('a lost game 1 run shows the "Chưa hoàn thành" popup and replays game 1', async ({ page }) => {
  await page.goto('/game');
  const game = page.frameLocator(game1);
  await endGame1(game, { won: false, mistakes: 2, elapsed: 90, added: 0, coin: false, stars: 0 });
  await expect(game.getByRole('img', { name: 'Chưa hoàn thành', exact: true })).toBeVisible();
  await expect(game.getByRole('button', { name: 'Tiếp tục', exact: true })).toHaveCount(0);
  await game.getByRole('button', { name: 'Chơi lại', exact: true }).click();
  await expect(game.locator('.ll-end')).toHaveCount(0);
  await expect(page).toHaveURL(/\/game(?:\?|$)/);
  await expect(game.locator('#pause')).toBeEnabled({ timeout: 10000 });
});

/** Closes whatever covers the board (tutorial spotlights and cards) until a move can be made. */
async function clearCovers(game: FrameLocator) {
  const cover = () =>
    game.locator('body').evaluate(() => {
      const overlay = document.querySelector<HTMLElement>('#overlay')!;
      if (document.querySelector('.tut-focus.ready')) return 'focus';
      if (document.querySelector('.tut-focus')) return 'wait';
      if (!overlay.hidden) return 'card';
      return (0, eval)('opening') ? 'wait' : '';
    });
  for (let now = await cover(); now; now = await cover()) {
    if (now === 'focus') await game.locator('.tut-focus').click({ position: { x: 10, y: 10 } });
    else if (now === 'card') await game.locator('#modalActions button').first().click();
    else await game.locator('body').evaluate(() => new Promise((r) => setTimeout(r, 100)));
  }
}

test('playing all three game 2 maps ends with a full score; back returns to the lessons', async ({
  page,
}) => {
  test.setTimeout(120000); // Three maps, about 35 s on an idle computer.
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/game-2');
  const game = page.frameLocator(game2);
  await expect(game.locator('#board .cell').first()).toBeVisible();
  // The shortest way through each map; the last step down leaves by the stairs.
  const maps = ['ddlldrrrdd', 'rddllddrrrd', 'lddrrddllld'];
  const directions = { d: 'down', u: 'up', l: 'left', r: 'right' };
  for (const map of maps) {
    for (const step of map) {
      await clearCovers(game);
      await game.locator(`[data-dir="${directions[step as 'd']}"]`).click();
    }
  }
  await expect(game.getByRole('img', { name: 'Hoàn thành', exact: true })).toBeVisible();
  await expect(game.locator('.ll-end-score')).toHaveText('100');
  const broken = await game
    .locator('body')
    .evaluate(() => [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src));
  expect(broken).toEqual([]);
  await game.getByRole('button', { name: 'Tiếp tục', exact: true }).click();
  await expect(page).toHaveURL(/\/result/);

  await page.goto('/game-2');
  await expect(game.locator('#board .cell').first()).toBeVisible();
  await clearCovers(game);
  await game.getByRole('button', { name: 'Quay lại', exact: true }).click();
  await game.getByRole('button', { name: 'Thoát trò chơi', exact: true }).click();
  await expect(page).toHaveURL(/skill-detail/);
  expect(errors).toEqual([]);
});

test('game 2 opens on the empty board, then the fire, then the phone, then the tutorial', async ({
  page,
}) => {
  await page.goto('/game-2');
  const game = page.frameLocator(game2);
  const fire = game.locator('#board [aria-label="Lửa"]');
  const phone = game.locator('#board [aria-label="Điện thoại"]');
  await expect(game.locator('#board .cell')).toHaveCount(20);
  await game.getByRole('button', { name: 'Bắt đầu', exact: true }).click();
  await expect(fire).toHaveCount(0);
  await expect(phone).toHaveCount(0);
  await expect(fire).toHaveCount(2);
  await expect(phone).toHaveCount(0);
  await expect(phone).toHaveCount(1);
  // No notice for the phone: the tutorial comes next.
  await expect(game.getByText(/đường ngắn nhất đến lối ra/)).toBeVisible();
});

test('the game gallery lists both games and old links still open game 1', async ({ page }) => {
  await page.goto('/gamedoan');
  await expect(page).toHaveURL(/gamedoan/);
  await page.getByRole('button', { name: /Game 2 · Giải cứu/ }).click();
  await expect(page).toHaveURL(/game-2/);
  await page.goto('/gamedoan/play?view=play');
  await expect(page).toHaveURL(/\/game(?:\?|$)/);
  await expect(page.frameLocator(game1).locator('#game-screen')).toBeVisible();
});

test('game 1 has no zoom by hand: a second finger does nothing, one finger pans', async ({
  page,
}) => {
  await page.goto('/game');
  const game = page.frameLocator(game1);
  // A replayed run opens with no card and no tutorial.
  await endGame1(game, { won: false, mistakes: 0, elapsed: 9, added: 0, coin: false, stars: 0 });
  await game.getByRole('button', { name: 'Chơi lại', exact: true }).click();
  await expect(game.locator('#pause')).toBeEnabled({ timeout: 10000 });
  const result = await game.locator('body').evaluate(async () => {
    const img = document.getElementById('kitchen')!;
    const art = document.querySelector('.scene-art')!;
    const cam = document.getElementById('camera')!.getBoundingClientRect();
    const cy = cam.top + cam.height / 2;
    const fire = (type: string, id: number, x: number) =>
      img.dispatchEvent(
        new PointerEvent(type, {
          pointerId: id,
          pointerType: 'touch',
          isPrimary: id === 1,
          clientX: x,
          clientY: cy,
          bubbles: true,
          cancelable: true,
        }),
      );
    const box = () => art.getBoundingClientRect();
    const start = box();
    fire('pointerdown', 1, 160);
    fire('pointerdown', 2, 210);
    fire('pointermove', 2, 330);
    const pinched = box().width;
    fire('pointerup', 2, 330);
    fire('pointermove', 1, 150);
    fire('pointermove', 1, 110);
    const dragged = box().left - start.left;
    await new Promise((r) => setTimeout(r, 100));
    fire('pointerup', 1, 110);
    return { zoom: pinched / start.width, dragged };
  });
  expect(result.zoom).toBeCloseTo(1, 2);
  expect(result.dragged).toBeCloseTo(-40, 0);
});

test('game 4 shows a picture for each of its 10 questions, with music and a sound per answer', async ({
  page,
}) => {
  test.setTimeout(60000); // Ten questions, about 12 s on an idle computer.
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  // Counts the notes and keeps the music element.
  await page.addInitScript(() => {
    const w = window as unknown as { notes: number; music: HTMLAudioElement };
    w.notes = 0;
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (when) {
      w.notes++;
      start.call(this, when);
    };
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      w.music = this as HTMLAudioElement;
      return play.call(this);
    };
  });
  await page.goto('/game-4');
  const game = page.frameLocator('iframe');
  const inGame = <T>(code: string) =>
    game.locator('body').evaluate((_, source) => (0, eval)(source), code) as Promise<T>;
  await game.getByRole('button', { name: 'Bắt đầu nào!' }).click();
  await expect.poll(() => inGame('!!window.music && !music.paused')).toBe(true);
  for (let i = 0; i < 10; i++) {
    const picture = game.locator('#qpic');
    await expect(picture).toHaveAttribute('src', `img/cau/cau-${i + 1}.webp`);
    // What is drawn, at once: a picture still loading would leave the previous one on screen.
    const drawn = () =>
      picture.evaluate((el: HTMLImageElement) => [el.complete, el.naturalWidth, el.currentSrc]);
    const ready = [true, 700, expect.stringMatching(new RegExp(`/cau-${i + 1}\\.webp$`))];
    if (i === 0) await expect.poll(drawn).toEqual(ready);
    else expect(await drawn()).toEqual(ready);
    const right = await inGame<string>(`QUESTIONS[${i}].options[${i === 0 ? 1 : 0}]`);
    const notes = await inGame<number>('notes');
    await game.locator('.ans', { has: page.getByText(right, { exact: true }) }).click();
    expect(await inGame<number>('notes')).toBeGreaterThan(notes);
    await game.locator('#btn-check').click();
    await expect(game.locator('#fb-title')).toHaveText(i === 0 ? 'Chưa đúng rồi!' : 'Chính xác');
    await expect(game.locator('#fb-why')).toHaveText(
      await inGame<string>(`QUESTIONS[${i}].${i === 0 ? 'wrong[0]' : 'why'}`),
    );
    await game.locator('#btn-check').click();
  }
  await expect(game.locator('.ll-end-score')).toHaveText('90');
  expect(await inGame('music.paused')).toBe(true);
  expect(errors).toEqual([]);
});

test('game 1 says when a room has no hazard left, and its hint button carries the ad badge', async ({
  page,
}) => {
  await page.goto('/game');
  const game = page.frameLocator(game1);
  await game.getByRole('button', { name: /Bắt đầu/i }).click();
  const run = (code: string) =>
    game.locator('body').evaluate((_, source) => (0, eval)(source), code) as Promise<unknown>;
  await run(`Tutorial.clear(); clearLessonTimers(); setState('search')`);
  const hint = game.locator('#hint');
  await expect(hint).toBeVisible();
  await expect(hint.locator('img')).toHaveAttribute('src', /hud-bulb-ad\.svg/);
  await expect(hint.locator('#hint-badge')).toBeHidden();
  const toast = game.locator('#scene-toast');
  const ids = (await run('roomHazards().map((h) => h.id)')) as string[];
  for (const [i, id] of ids.entries()) {
    await run(`discover(CONFIG.hazards.find((h) => h.id === '${id}'))`);
    await game.locator('#skip-lesson').evaluate((el: HTMLElement) => el.click());
    if (i < ids.length - 1) await expect(toast).toBeHidden();
  }
  await expect(toast).toHaveText(
    'Phòng này đã hết mối nguy rồi! Bé đổi phòng để tìm mối nguy khác nhé!',
  );
  // It asks to change rooms, so it must not cover the arrows, also on a small phone.
  await page.setViewportSize({ width: 360, height: 640 });
  const box = async (selector: string) => (await game.locator(selector).boundingBox())!;
  const arrow = await box('#room-next');
  expect((await box('#scene-toast')).y).toBeGreaterThan(arrow.y + arrow.height);
  // It waits for the child, also behind the settings, and goes once they are in another room.
  await page.waitForTimeout(4500);
  await expect(toast).toBeVisible();
  await run(`setState('pause'); setState('search')`);
  await expect(toast).toBeVisible();
  await game.locator('#room-next').click();
  await expect(toast).toBeHidden();
});

test('game 1 gives one hint a run: backing out of the ad keeps the button, watching it removes it', async ({
  page,
}) => {
  await page.goto('/game');
  const game = page.frameLocator(game1);
  await game.getByRole('button', { name: /Bắt đầu/i }).click();
  await game
    .locator('body')
    .evaluate(() => (0, eval)(`Tutorial.clear(); clearLessonTimers(); setState('search')`));
  const hint = game.locator('#hint');
  await hint.click();
  await game.getByRole('button', { name: 'Để sau', exact: true }).click();
  await expect(hint).toBeVisible();
  await hint.click();
  await game.getByRole('button', { name: 'Xem quảng cáo', exact: true }).click();
  await game.getByRole('button', { name: 'Nhận gợi ý', exact: true }).click({ timeout: 10000 });
  await expect(game.locator('#hint-region')).toBeVisible();
  await expect(hint).toBeHidden();
  // Still gone once the hint is over and the search goes on.
  await expect(game.locator('#hint-region')).toBeHidden();
  await expect(game.locator('#pause')).toBeEnabled();
  await expect(hint).toBeHidden();
});

test('game 3 hides its bar while choosing and takes the life on the scene, before explaining', async ({
  page,
}) => {
  test.setTimeout(60000); // The film of the wrong choice plays through.
  // The game keeps its functions to itself; hand the test the ones that open a situation.
  await page.route('**/khoi-doc/game/main.js*', async (route) => {
    const response = await route.fetch();
    const body = (await response.text()).replace(
      '  HUD.build();',
      '  Object.assign(window, { HUD, situation, clearUI }); HUD.build();',
    );
    await route.fulfill({ response, body });
  });
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto('/games/khoi-doc/lifelab.html');
  await page.waitForFunction(() => 'HUD' in window);
  await page.evaluate(
    (source) => void (0, eval)(source),
    `document.querySelector('#ll-menu')?.remove(); clearUI(); HUD.show(true);
     situation(0, { mistakes: 0 })`,
  );
  const bar = page.locator('#hud');
  const lives = page.locator('.h-num');
  const explanation = page.locator('.fbox');
  await expect(page.locator('.choice .card')).toHaveCount(3);
  await expect(bar).toHaveCSS('opacity', '0');
  await page.waitForTimeout(700); // The cards take a tap once they are in.
  await page.locator('.choice .card').first().click();
  await expect(bar).toHaveCSS('opacity', '1');
  await expect(lives).toHaveText('5');
  await expect(lives).toHaveText('4', { timeout: 40000 });
  await expect(explanation).toHaveCount(0);
  await expect(page.locator('.choice')).toHaveCount(0);
  await expect(explanation).toBeVisible();
});

test('game 4 explains the very answer picked: each of the 30 wrong ones has its own words', async ({
  browser,
}) => {
  test.setTimeout(60000);
  // One run for the first wrong answer of every question, one for the second, one for the third.
  const runs = [1, 2, 3].map(async (nth) => {
    const page = await browser.newPage({ viewport: { width: 360, height: 640 } });
    await page.goto('/games/kiem-tra/lifelab.html');
    await page.getByRole('button', { name: 'Bắt đầu nào!' }).click();
    const shown: string[] = [];
    for (let i = 0; i < 10; i++) {
      const [answer, why] = await page.evaluate(
        ([q, k]) => {
          const { QUESTIONS } = window as unknown as {
            QUESTIONS: { options: string[]; wrong: string[] }[];
          };
          return [QUESTIONS[q].options[k], QUESTIONS[q].wrong[k - 1]];
        },
        [i, nth],
      );
      await page.locator('.ans', { has: page.getByText(answer, { exact: true }) }).click();
      await page.locator('#btn-check').click();
      await expect(page.locator('#fb-why')).toHaveText(why);
      shown.push(why);
      await page.locator('#btn-check').click();
    }
    await page.close();
    return shown;
  });
  const shown = (await Promise.all(runs)).flat();
  expect(new Set(shown).size).toBe(30);
});

test('game 2 slides the next map in, then shows its card', async ({ page }) => {
  await page.goto('/games/escape/lifelab.html');
  await expect(page.locator('#board .cell')).toHaveCount(20);
  // Read in the same moment: the slide is over in less than a second.
  const sliding = await page.evaluate(
    (source) => (0, eval)(source) as unknown,
    `$('#overlay').hidden = true; win();
     [document.querySelectorAll('.leaving').length, $('.stage-number').textContent, $('#overlay').hidden]`,
  );
  expect(sliding).toEqual([2, '2/3', true]);
  await expect(page.locator('#modalTitle')).toHaveText('Map 2');
  await expect(page.locator('.leaving')).toHaveCount(0);
  await page.getByRole('button', { name: 'Xác nhận', exact: true }).click();
  await expect(page.locator('.tut-focus')).toBeVisible();
});

test('game 2 gives 36 moves and scores 100 for 29 steps, 10 less per extra step, 50 at least', async ({
  page,
}) => {
  await page.goto('/games/escape/lifelab.html');
  await expect(page.locator('#moves')).toHaveText('36/36');
  const scores = await page.evaluate(
    (source) => (0, eval)(source) as number[],
    '[29, 30, 31, 32, 33, 34, 35, 36].map((steps) => { moves = MOVES - steps; return points(); })',
  );
  expect(scores).toEqual([100, 90, 80, 70, 60, 50, 50, 50]);
  // The lesson's page says the same number.
  await page.goto('/lesson-2');
  await expect(page.getByText('36 lượt', { exact: true })).toBeVisible();
});

test('game 3 offers "Bắt đầu chơi" first, and going on or starting over once a run was left', async ({
  page,
}) => {
  test.setTimeout(90000); // Loads the game four times.
  const menu = page.locator('#ll-menu');
  const buttons = menu.locator('.m-actions button');
  const lives = page.locator('.h-num');
  const saved = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem('situations-run-v1') ?? 'null'));
  // The films are not what is tested: jump to the end of whichever is playing.
  await page.addInitScript(() => {
    setInterval(() => {
      for (const film of document.querySelectorAll<HTMLVideoElement>('#media video'))
        if (!film.paused && film.duration - film.currentTime > 1)
          film.currentTime = film.duration - 0.4;
    }, 300);
  });
  const open = async () => {
    await page.goto('/games/khoi-doc/lifelab.html');
    // Loaded: the buttons then start the game at once.
    await expect(page.locator('.ll-pop button')).toBeEnabled({ timeout: 20000 });
  };
  await page.setViewportSize({ width: 844, height: 390 });
  await open();
  await expect(buttons).toHaveText(['Bắt đầu chơi']);
  await buttons.first().click();
  await expect(menu).toHaveCount(0);
  expect(await saved()).toBeNull(); // Nothing has been played yet.
  await page.locator('.ll-pop button').click();
  await expect.poll(saved).toMatchObject({ at: 0, mistakes: 0 });

  // Left in the 4th situation, with two lives gone and one answer already ruled out.
  await page.evaluate(() =>
    localStorage.setItem(
      'situations-run-v1',
      JSON.stringify({ at: 3, mistakes: 2, off: ['B'], met: true }),
    ),
  );
  await open();
  await expect(buttons).toHaveText(['Tiếp tục', 'Bắt đầu lại']);
  await buttons.first().click();
  await expect(lives).toHaveText('3');
  const cards = page.locator('.choice:not(.locked) .card');
  await expect(cards).toHaveCount(3, { timeout: 20000 });
  await expect(cards.nth(1)).toHaveClass(/\boff\b/);
  await expect(cards.first()).toContainText(/đóng cửa/i);
  // A wrong answer counts at once, a right one moves the run on.
  await cards.nth(2).click();
  expect(await saved()).toMatchObject({ at: 3, mistakes: 3, off: ['B', 'C'] });

  await open();
  await buttons.last().click();
  await expect(lives).toHaveText('5');
  await expect.poll(saved).toMatchObject({ at: 0, mistakes: 0, off: [] });

  // Only the last film was left: the run ends, and the next visit starts afresh.
  await page.evaluate(() =>
    localStorage.setItem(
      'situations-run-v1',
      JSON.stringify({ at: 5, mistakes: 1, off: [], met: true }),
    ),
  );
  await open();
  await buttons.first().click();
  await expect(page.locator('.scr.res')).toHaveCount(1, { timeout: 20000 });
  expect(await saved()).toBeNull();
});
