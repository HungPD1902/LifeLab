import { test, expect, type FrameLocator } from '@playwright/test';

const game1 = 'iframe[title="Game 1 · Truy tìm nguy cơ cháy"]';
const game2 = 'iframe[title="Game 2 · Giải cứu thoát hiểm"]';

test('game 1 opens with the new design and its back button returns to lesson 1', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/lesson-1');
  await page.getByRole('button', { name: 'Bắt đầu chơi', exact: true }).click();
  await expect(page).toHaveURL(/\/game(?:\?|$)/);
  const game = page.frameLocator(game1);
  await expect(game.locator('#game-screen')).toBeVisible();
  await expect(game.locator('.hud-title')).toHaveText('Bài 1: Nhận biết');
  await expect(game.locator('#timer')).toHaveText('01:30');
  await game.getByRole('button', { name: /Bắt đầu nào/i }).click();
  await expect(game.locator('#pause')).toBeEnabled();
  await game.getByRole('button', { name: 'Về bài 1', exact: true }).click();
  await expect(page).toHaveURL(/lesson-1/);
  expect(errors).toEqual([]);
});

test('winning game 1 opens the result screen, which continues to lesson 2 and game 2', async ({
  page,
}) => {
  await page.goto('/game');
  const game = page.frameLocator(game1);
  await expect(game.locator('#game-screen')).toBeVisible();
  await expect.poll(() => game.locator('body').evaluate(() => 'LearningApp' in window)).toBe(true);
  await game.locator('body').evaluate(() => {
    const app = (window as unknown as { LearningApp: { showGameResult: (r: object) => void } })
      .LearningApp;
    app.showGameResult({ won: true, mistakes: 0, elapsed: 40, added: 20, coin: true, stars: 3 });
  });
  await expect(page).toHaveURL(/\/result/);
  await expect(page.getByText('Bạn đã hoàn thành Bài 1: Nhận biết')).toBeVisible();
  await expect(page.getByText('Nguy cơ tìm thấy')).toBeVisible();
  await expect(page.getByText('00:40')).toBeVisible();
  await page.getByRole('button', { name: 'Tiếp tục bài tiếp theo', exact: true }).click();
  await expect(page).toHaveURL(/lesson-2/);
  await page.getByRole('button', { name: 'Bắt đầu chơi', exact: true }).click();
  await expect(page).toHaveURL(/game-2/);
  await expect(page.frameLocator(game2).locator('.header h1')).toHaveText('Bài 2: Thoát hiểm');
});

test('a lost game 1 run also opens the result screen and replays game 1', async ({ page }) => {
  await page.goto('/game');
  const game = page.frameLocator(game1);
  await expect(game.locator('#game-screen')).toBeVisible();
  await expect.poll(() => game.locator('body').evaluate(() => 'LearningApp' in window)).toBe(true);
  await game.locator('body').evaluate(() => {
    const app = (window as unknown as { LearningApp: { showGameResult: (r: object) => void } })
      .LearningApp;
    app.showGameResult({ won: false, mistakes: 2, elapsed: 90, added: 0, coin: false, stars: 0 });
  });
  await expect(game.getByRole('button', { name: 'Tiếp tục Bài 2 →' })).toHaveCount(0);
  await expect(page).toHaveURL(/\/result/);
  await expect(page.getByText('Bạn chưa hoàn thành Bài 1: Nhận biết. Thử lại nhé!')).toBeVisible();
  await expect(page.getByText('01:30')).toBeVisible();
  await page.getByRole('button', { name: 'Chơi lại để cải thiện điểm', exact: true }).click();
  await expect(page).toHaveURL(/\/game(?:\?|$)/);
});

async function clearModals(game: FrameLocator) {
  const overlay = game.locator('#overlay');
  for (let i = 0; i < 6 && (await overlay.isVisible()); i++) {
    const title = (await game.locator('#modalTitle').textContent()) ?? '';
    if (title === 'Giải cứu thành công!') return;
    if (title.includes('GỌI CỨU HỘ')) {
      for (const value of [0, 2, 3, 5])
        await game.locator(`#modalBody input[value="${value}"]`).check();
    }
    await game.locator('#modalActions button').first().click();
  }
}

test('playing all three game 2 stages opens the result screen; back returns to lesson 2', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/game-2');
  const game = page.frameLocator(game2);
  await expect(game.locator('#board .cell').first()).toBeVisible();
  const route = [
    ...['down', 'down', 'right', 'down'],
    ...['left', 'down', 'right', 'right', 'down', 'down', 'down'],
    ...['right', 'down', 'down', 'down', 'left', 'down', 'right', 'right', 'down'],
  ];
  for (const dir of route) {
    await clearModals(game);
    await game.locator(`[data-dir="${dir}"]`).click();
    await clearModals(game);
  }
  await expect(game.locator('#modalTitle')).toHaveText('Giải cứu thành công!');
  const broken = await game
    .locator('body')
    .evaluate(() => [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src));
  expect(broken).toEqual([]);
  await expect(page).toHaveURL(/\/result/);
  await expect(page.getByText('Bạn đã hoàn thành Bài 2: Kỹ năng thoát hiểm cơ bản')).toBeVisible();
  await expect(page.getByText('Điểm kỹ năng')).toBeVisible();
  await page.getByRole('button', { name: 'Tiếp tục bài tiếp theo', exact: true }).click();
  await expect(page).toHaveURL(/lesson-3/);

  await page.goto('/game-2');
  await page.frameLocator(game2).getByRole('button', { name: 'Bắt đầu nào!' }).click();
  await page.frameLocator(game2).getByRole('button', { name: 'Về bài 2', exact: true }).click();
  await expect(page).toHaveURL(/lesson-2/);
  expect(errors).toEqual([]);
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

test('game 1 pinch zoom follows the fingers smoothly and a zoomed room can be panned', async ({
  page,
}) => {
  await page.goto('/game');
  const game = page.frameLocator(game1);
  await game.getByRole('button', { name: /Bắt đầu nào/i }).click();
  await expect(game.locator('#pause')).toBeEnabled();
  const result = await game.locator('body').evaluate(async () => {
    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const img = document.getElementById('kitchen')!;
    const art = document.querySelector('.scene-art')!;
    const fire = (type: string, id: number, x: number, y: number) =>
      img.dispatchEvent(
        new PointerEvent(type, {
          pointerId: id,
          pointerType: 'touch',
          isPrimary: id === 1,
          clientX: x,
          clientY: y,
          bubbles: true,
          cancelable: true,
          buttons: type === 'pointerup' ? 0 : 1,
        }),
      );
    const cam = document.getElementById('camera')!.getBoundingClientRect();
    const cy = cam.top + cam.height / 2;
    const width = () => art.getBoundingClientRect().width;
    const point = () => {
      const b = art.getBoundingClientRect();
      return [(185 - b.left) / b.width, (cy - b.top) / b.height];
    };
    const start = width();
    const anchor = point();
    const widths: number[] = [];
    fire('pointerdown', 1, 150, cy);
    fire('pointerdown', 2, 220, cy);
    for (let d = 100; d <= 250; d += 30) {
      fire('pointermove', 1, 185 - d / 2, cy);
      fire('pointermove', 2, 185 + d / 2, cy);
      await sleep(20);
      widths.push(width());
    }
    const after = point();
    fire('pointerup', 2, 310, cy);
    fire('pointerup', 1, 60, cy);
    // An overshooting pinch springs back to the 3× limit.
    await sleep(450);
    const settled = width();
    const left = art.getBoundingClientRect().left;
    fire('pointerdown', 1, 200, cy);
    for (let i = 1; i <= 5; i++) fire('pointermove', 1, 200 - 20 * i, cy);
    const dragged = left - art.getBoundingClientRect().left;
    await sleep(100);
    fire('pointerup', 1, 100, cy);
    return {
      start,
      widths,
      settled,
      drift: Math.hypot(after[0] - anchor[0], after[1] - anchor[1]),
      dragged,
    };
  });
  // Every step of the pinch grows the room; past 3× it only gives a little.
  for (let i = 1; i < result.widths.length; i++) {
    expect(result.widths[i]).toBeGreaterThanOrEqual(result.widths[i - 1]);
  }
  expect(result.widths.at(-1)! / result.start).toBeLessThan(3.5);
  expect(result.settled / result.start).toBeCloseTo(3, 1);
  expect(result.drift).toBeLessThan(0.01);
  // The drag follows the finger once it passes the 8px tap threshold.
  expect(result.dragged).toBeCloseTo(80, 0);
});

test('game 1 double-tap and the zoom button zoom without costing time', async ({ page }) => {
  await page.goto('/game');
  const game = page.frameLocator(game1);
  await game.getByRole('button', { name: /Bắt đầu nào/i }).click();
  await expect(game.locator('#pause')).toBeEnabled();
  const result = await game.locator('body').evaluate(async () => {
    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const art = document.querySelector('.scene-art')!;
    const zoom = () => art.getBoundingClientRect().width;
    // A spot of the room picture that is not one of the tappable objects.
    let spot: [number, number] | null = null;
    for (let y = 380; y < 620 && !spot; y += 6)
      for (let x = 40; x < 340; x += 6) {
        const el = document.elementFromPoint(x, y);
        if (el?.closest('.scene-art') && !el.closest('.object')) {
          spot = [x, y];
          break;
        }
      }
    const target = document.elementFromPoint(...spot!)!;
    const tap = () => {
      for (const type of ['pointerdown', 'pointerup'])
        target.dispatchEvent(
          new PointerEvent(type, {
            pointerId: 1,
            pointerType: 'touch',
            isPrimary: true,
            clientX: spot![0],
            clientY: spot![1],
            bubbles: true,
            cancelable: true,
          }),
        );
    };
    const before = zoom();
    tap();
    await sleep(100);
    tap();
    await sleep(450);
    const doubleTapped = zoom() / before;
    tap();
    await sleep(100);
    tap();
    await sleep(450);
    const back = zoom() / before;
    const button = document.querySelector<HTMLButtonElement>('.lifelab-zoom')!;
    button.click();
    await sleep(450);
    const buttonZoom = zoom() / before;
    const label = button.getAttribute('aria-label');
    return { doubleTapped, back, buttonZoom, label };
  });
  expect(result.doubleTapped).toBeCloseTo(2.4, 1);
  expect(result.back).toBeCloseTo(1, 1);
  expect(result.buttonZoom).toBeCloseTo(2.4, 1);
  expect(result.label).toBe('Thu nhỏ, xem toàn bộ phòng');
  await expect(game.locator('#timer')).not.toHaveText(/01:2[0-4]|01:1/);
});
