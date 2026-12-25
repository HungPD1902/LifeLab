import { expect, test, type Page } from '@playwright/test';
import { mascotStage, rewardFor, type RewardRecord } from '../src/features/gamedoan/rewards';
import { makeRun } from '../src/features/gamedoan/result';
import { lessonScore, type GameNo } from '../src/features/gamedoan/scoring';

// The shared scoring and pieces rule (scoring.ts, rewards.ts).
const pieces = (game: GameNo, left: number) =>
  rewardFor(game, lessonScore(game, left), true, undefined).reward.pieces;

test('the four games share one scale: 50 for just finishing, 100 for the ideal run', () => {
  const scores = (game: GameNo, lefts: number[]) => lefts.map((left) => lessonScore(game, left));
  expect(scores(1, [0, 26, 27, 62, 63, 90, 170])).toEqual([50, 60, 70, 80, 90, 100, 100]);
  expect(scores(2, [0, 1, 2, 3, 4, 5, 6, 7])).toEqual([50, 60, 60, 70, 80, 90, 90, 100]);
  expect(scores(3, [1, 2, 3, 4, 5])).toEqual([50, 60, 80, 90, 100]);
  expect(scores(4, [5, 6, 7, 8, 9, 10])).toEqual([50, 60, 70, 80, 90, 100]);
});

test('the games pay up to 8, 12, 20 and 15 pieces, by rating', () => {
  expect([0, 26, 27, 62, 63].map((s) => pieces(1, s))).toEqual([4, 4, 6, 6, 8]);
  expect([0, 2, 3, 4, 5].map((m) => pieces(2, m))).toEqual([6, 6, 9, 9, 12]);
  expect([1, 2, 3, 4, 5].map((l) => pieces(3, l))).toEqual([10, 10, 15, 20, 20]);
  expect([5, 6, 7, 8, 9].map((c) => pieces(4, c))).toEqual([8, 8, 12, 12, 15]);
});

test('an unfinished run scores 0 in every game', () => {
  expect(makeRun(1, { won: false, left: 0, found: 7, total: 8 }, 180).score).toBe(0);
  expect(makeRun(2, { won: false, moves: 4, total: 36 }, 60).score).toBe(0);
  expect(makeRun(3, { won: false, mistakes: 5, done: 3 }, 60).score).toBe(0);
  expect(makeRun(4, { won: false, correct: 4, total: 10 }, 60).score).toBe(0);
});

test('playing again pays only the improvement, in stars and in pieces', () => {
  let record: RewardRecord | undefined;
  const play = (score: number, finished = true) => {
    const paid = rewardFor(3, score, finished, record);
    record = paid.record;
    return [paid.reward.stars, paid.reward.pieces];
  };
  expect(play(0, false)).toEqual([0, 0]);
  expect(play(60)).toEqual([60, 10]);
  expect(play(90)).toEqual([30, 10]);
  expect(play(90)).toEqual([0, 0]);
  expect(play(50)).toEqual([0, 0]);
  expect(play(0, false)).toEqual([0, 0]);
  expect(play(100)).toEqual([10, 0]);
  expect(record).toEqual({ stars: 100, pieces: 20 });
});

test('one skill rated "Tốt" reaches stage 2; finishing the smallest group reaches stage 3', () => {
  expect(mascotStage(39).stage).toBe(1);
  expect(mascotStage(6 + 9 + 15 + 12)).toEqual({ stage: 2, target: 100 });
  expect(mascotStage(4 * (4 + 6 + 10 + 8)).stage).toBe(3);
});

async function answerQuiz(page: Page, rightOnes: number) {
  await page.goto('/game-4');
  const game = page.frameLocator('iframe');
  await game.getByRole('button', { name: 'Bắt đầu nào!' }).click();
  for (let i = 0; i < 10; i++) {
    const text = (await game
      .locator('body')
      .evaluate(
        (_, source) => (0, eval)(source),
        `QUESTIONS[${i}].options[${i < rightOnes ? 0 : 1}]`,
      )) as string;
    await game.locator('.ans', { has: page.getByText(text, { exact: true }) }).click();
    await game.locator('#btn-check').click();
    await game.locator('#btn-check').click();
  }
  return game;
}

test('game 4 is finished from 5 correct answers', async ({ page }) => {
  test.setTimeout(90000); // Two rounds of ten questions.
  let game = await answerQuiz(page, 4);
  await expect(game.getByRole('img', { name: 'Chưa hoàn thành', exact: true })).toBeVisible();
  game = await answerQuiz(page, 5);
  await expect(game.locator('.ll-end-score')).toHaveText('50');
  await expect(game.locator('.ll-end-pill')).toHaveText(/50\s*8/);
});

test('the real endings of games 1 to 3 pay by the same rule', async ({ page }) => {
  test.setTimeout(90000); // Loads three games.
  const game = page.frameLocator('iframe');
  const inGame = (code: string) =>
    game.locator('body').evaluate((_, source) => void (0, eval)(source), code);
  const paid = async (score: string, reward: RegExp) => {
    await expect(game.locator('.ll-end-score')).toHaveText(score, { timeout: 20000 });
    await expect(game.locator('.ll-end-pill')).toHaveText(reward);
  };
  const loaded = (code: string) =>
    expect
      .poll(() => game.locator('body').evaluate((_, c) => !!(0, eval)(c), code), { timeout: 20000 })
      .toBe(true);

  await page.goto('/game');
  await loaded("'LearningApp' in window && !!window.LifeLabEnd?.replay");
  await inGame('CONFIG.hazards.forEach((h) => found.add(h.id)); remaining = 40; finish(true)');
  await paid('70', /70\s*6/);

  await page.goto('/game-2');
  await loaded('typeof points === "function" && !!window.LifeLabEnd?.replay');
  await inGame('stage = levels.length - 1; moves = 5; win()');
  await paid('90', /90\s*12/);

  // Game 3: only its last film is left, three lives gone.
  await page.evaluate(() =>
    localStorage.setItem(
      'situations-run-v1',
      JSON.stringify({ at: 5, mistakes: 3, off: [], met: true }),
    ),
  );
  await page.setViewportSize({ width: 844, height: 390 }); // Game 3 is played on its side.
  await page.goto('/game-3');
  // Loaded: the menu's button then starts the game at once.
  await expect(game.locator('.ll-pop button')).toBeEnabled({ timeout: 20000 });
  await game.locator('#ll-menu .m-actions button').first().click();
  await paid('60', /60\s*10/);
});

test('the lesson pages promise 8, 12, 20 and 15 pieces; the mascot counts towards 40 pieces', async ({
  page,
}) => {
  for (const [i, most] of [8, 12, 20, 15].entries()) {
    await page.goto(`/lesson-${i + 1}`);
    await expect(page.getByText('Phần thưởng tối đa', { exact: true })).toBeVisible();
    await expect(page.getByText(String(most), { exact: true })).toBeVisible();
  }
  await page.goto('/mascot');
  await expect(page.getByText(/Cần thêm 40 mảnh để lên giai đoạn 2/)).toBeVisible();
});
