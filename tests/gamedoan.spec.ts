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

test('winning game 1 continues to lesson 2, which opens game 2', async ({ page }) => {
  await page.goto('/game');
  const game = page.frameLocator(game1);
  await expect(game.locator('#game-screen')).toBeVisible();
  await expect.poll(() => game.locator('body').evaluate(() => 'LearningApp' in window)).toBe(true);
  await game.locator('body').evaluate(() => {
    const app = (window as unknown as { LearningApp: { showGameResult: (r: object) => void } })
      .LearningApp;
    app.showGameResult({ won: true, mistakes: 0, elapsed: 40, added: 20, coin: true, stars: 3 });
  });
  await game.getByRole('button', { name: 'Tiếp tục Bài 2 →', exact: true }).click();
  await expect(page).toHaveURL(/lesson-2/);
  await page.getByRole('button', { name: 'Bắt đầu chơi', exact: true }).click();
  await expect(page).toHaveURL(/game-2/);
  await expect(page.frameLocator(game2).locator('.header h1')).toHaveText('Bài 2: Thoát hiểm');
});

test('a lost game 1 run only offers a replay', async ({ page }) => {
  await page.goto('/game');
  const game = page.frameLocator(game1);
  await expect(game.locator('#game-screen')).toBeVisible();
  await expect.poll(() => game.locator('body').evaluate(() => 'LearningApp' in window)).toBe(true);
  await game.locator('body').evaluate(() => {
    const app = (window as unknown as { LearningApp: { showGameResult: (r: object) => void } })
      .LearningApp;
    app.showGameResult({ won: false, mistakes: 2, elapsed: 90, added: 0, coin: false, stars: 0 });
  });
  await expect(game.getByRole('button', { name: /Chơi lại/ })).toBeVisible();
  await expect(game.getByRole('button', { name: 'Tiếp tục Bài 2 →' })).toHaveCount(0);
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

test('playing all three game 2 stages continues to lesson 3; back returns to lesson 2', async ({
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
  await game.getByRole('button', { name: 'Tiếp tục Bài 3 →', exact: true }).click();
  await expect(page).toHaveURL(/lesson-3/);

  await page.goto('/game-2');
  await page.frameLocator(game2).getByRole('button', { name: 'Bắt đầu nào!' }).click();
  await page.frameLocator(game2).getByRole('button', { name: 'Về bài 2', exact: true }).click();
  await expect(page).toHaveURL(/lesson-2/);
  expect(errors).toEqual([]);
});

test('the game gallery lists both games and old links still open game 1', async ({ page }) => {
  await page.goto('/skills');
  await page.getByRole('button', { name: 'Game An toàn khi có cháy', exact: true }).click();
  await expect(page).toHaveURL(/gamedoan/);
  await page.getByRole('button', { name: /Game 2 · Giải cứu/ }).click();
  await expect(page).toHaveURL(/game-2/);
  await page.goto('/gamedoan/play?view=play');
  await expect(page).toHaveURL(/\/game(?:\?|$)/);
  await expect(page.frameLocator(game1).locator('#game-screen')).toBeVisible();
});
