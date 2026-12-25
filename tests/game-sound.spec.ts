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
    // The whole room shows for a moment first, then zooms in.
    await expect(game.getByText(/Bé có 3 phút để tìm 8 nguy cơ/)).toBeVisible({ timeout: 12000 });
    await game.locator('.tut-focus.ready').click({ position: { x: 10, y: 500 } });
    // The zoom step: a child who does not try it can tap on.
    await expect(game.getByText(/để phóng to/)).toBeVisible();
    await expect(game.locator('.tut-zoom.ready')).toBeAttached();
    await game.locator('#camera').click({ position: { x: 40, y: 400 } });
    await expect(game.getByText(/tàn thuốc còn cháy/)).toBeVisible();
    // Finished once in this browser (what used to hide it for good).
    await run(game, `profile.tutorialV3 = true; save()`);
    await page.reload();
  }
});

// One test per game: each opens its game twice, and a game takes seconds to load.
const soundSettings = [
  {
    path: '/game',
    rows: 3,
    ready: `Tutorial.clear(); setState('search')`,
    key: 'Âm lượng nhạc nền',
  },
  { path: '/game-2', rows: 2, ready: '', key: 'Âm lượng nhạc nền' },
  { path: '/game-4', rows: 2, ready: '', key: 'Âm lượng nhạc nền' },
];
for (const { path, rows, ready, key } of soundSettings) {
  test(`the settings of ${path} hold the volume only and remember it; back pauses`, async ({
    page,
  }) => {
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
      const choice = (name: string) => game.getByRole('button', { name, exact: true });
      await expect(choice('Chơi lại')).toHaveCount(0);
      await expect(choice('Thoát trò chơi')).toHaveCount(0);
      const slider = game.getByRole('slider', { name: key });
      if (visit === 1) {
        await slider.fill('10');
        await expect(game.locator('.ll-vol output').first()).toHaveText('10%');
        await game.getByRole('button', { name: 'Tắt âm thanh', exact: true }).last().click();
      } else {
        await expect(slider).toHaveValue('10');
        await expect(game.locator('.ll-vol-mute')).toHaveAttribute('aria-label', 'Bật âm thanh');
        await choice('Xong').click();
        await expect(game.locator('.ll-vol')).toHaveCount(0);
        await game
          .getByRole('button', { name: 'Quay lại', exact: true })
          .evaluate((el: HTMLElement) => el.click());
        await expect(choice('Tiếp tục')).toBeVisible();
        await expect(choice('Chơi lại')).toBeVisible();
        await expect(choice('Thoát trò chơi')).toBeVisible();
        await expect(game.locator('.ll-vol')).toHaveCount(0);
      }
    }
  });
}

for (const won of [true, false]) {
  test(`the end popup is clearly heard when the run is ${won ? 'completed' : 'not completed'}`, async ({
    page,
  }) => {
    // Listens to everything that goes to the speakers, keeping the loudest moment.
    await page.addInitScript(() => {
      const w = window as unknown as { loudest: number };
      w.loudest = 0;
      const connect = AudioNode.prototype.connect as (...args: unknown[]) => AudioNode;
      AudioNode.prototype.connect = function (this: AudioNode, ...args: unknown[]) {
        if (args[0] === this.context.destination) {
          const ear = this.context.createAnalyser();
          const wave = new Float32Array(ear.fftSize);
          connect.call(this, ear);
          setInterval(() => {
            ear.getFloatTimeDomainData(wave);
            const power = wave.reduce((sum, v) => sum + v * v, 0) / wave.length;
            w.loudest = Math.max(w.loudest, Math.sqrt(power));
          }, 30);
        }
        return connect.apply(this, args);
      } as typeof AudioNode.prototype.connect;
    });
    await page.goto('/games/escape/lifelab.html');
    await expect(page.locator('#board .cell')).toHaveCount(20);
    await page.mouse.click(5, 5); // Sound may only start from a tap.
    await page.evaluate(
      (source) => void (0, eval)(source),
      `LifeLabEnd.show({ won: ${won}, score: 90, stars: 90, pieces: 9 })`,
    );
    await expect(page.locator('.ll-end.landed')).toBeVisible();
    await page.evaluate(() => ((window as unknown as { loudest: number }).loudest = 0)); // Not the thud.
    await expect
      .poll(() => page.evaluate(() => (window as unknown as { loudest: number }).loudest), {
        timeout: 10000,
      })
      .toBeGreaterThan(0.15);
  });
}
