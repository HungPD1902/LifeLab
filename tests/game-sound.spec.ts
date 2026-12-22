import { test, expect, type FrameLocator, type Page } from '@playwright/test';

const frame = (page: Page) => page.frameLocator('iframe');
/** Runs `code` among the game's own top-level names. */
const run = (game: FrameLocator, code: string) =>
  game.locator('body').evaluate((_, source) => (0, eval)(source), code);

test('game 1 shows its tutorial every time it is opened', async ({ page }) => {
  await page.goto('/game');
  for (let visit = 0; visit < 2; visit++) {
    const game = frame(page);
    await game.getByRole('button', { name: /Bắt đầu/ }).click();
    // The whole room shows for 3 s first, then zooms in.
    await expect(game.getByText(/Bé có 3 phút để tìm 8 nguy cơ/)).toBeVisible({ timeout: 12000 });
    await game.locator('.tut-focus.ready').click({ position: { x: 10, y: 500 } });
    await expect(game.getByText(/tàn thuốc còn cháy/)).toBeVisible();
    // Finished once in this browser (what used to hide it for good).
    await run(game, `profile.tutorialV3 = true; save()`);
    await page.reload();
  }
});

test('the pause popup of games 1, 2 and 4 sets the volume and remembers it', async ({ page }) => {
  const games = [
    {
      path: '/game',
      rows: 3,
      ready: `Tutorial.clear(); setState('search')`,
      key: 'Âm lượng nhạc nền',
    },
    { path: '/game-2', rows: 2, ready: '', key: 'Âm lượng nhạc nền' },
    { path: '/game-4', rows: 1, ready: '', key: 'Âm lượng hiệu ứng' },
  ];
  for (const { path, rows, ready, key } of games) {
    for (const visit of [1, 2]) {
      await page.goto(path);
      const game = frame(page);
      await game
        .getByRole('button', { name: /Bắt đầu/ })
        .first()
        .click();
      if (ready) await run(game, `clearLessonTimers(); ${ready}`);
      const open =
        path === '/game'
          ? '#pause'
          : path === '/game-2'
            ? '#instructions'
            : '[aria-label="Cài đặt"]';
      await game.locator(open).evaluate((el: HTMLElement) => el.click());
      await expect(game.locator('.ll-vol input')).toHaveCount(rows);
      const slider = game.getByRole('slider', { name: key });
      if (visit === 1) {
        await slider.fill('10');
        await expect(game.locator('.ll-vol output').first()).toHaveText('10%');
        await game.getByRole('button', { name: 'Tắt âm thanh', exact: true }).last().click();
      } else {
        await expect(slider).toHaveValue('10');
        await expect(game.locator('.ll-vol-mute')).toHaveAttribute('aria-label', 'Bật âm thanh');
      }
    }
  }
});
