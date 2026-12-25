// One scoring rule for the four games. Each game measures what the
// child has left in its own unit; `pass` just finishes the lesson (50 points) and `best` is the
// ideal run (100 points). Everything between is linear, rounded to 10 points.
// The games' own cards use the same numbers: escape/game.js points(), khoi-doc/game/main.js
// result(), kiem-tra/main.js rating(), gamedoan/game.js finish().
export type GameNo = 1 | 2 | 3 | 4;

export const SCALES: Record<GameNo, { pass: number; best: number }> = {
  1: { pass: 0, best: 90 }, // seconds left of 180: every hazard found in half the time
  2: { pass: 0, best: 7 }, // moves left of 36: the shortest way takes 29
  3: { pass: 1, best: 5 }, // lives left of 5: no wrong choice
  4: { pass: 5, best: 10 }, // correct answers of 10
};

/** Points (50–100) of a finished run with `left` of the game's own unit. */
export function lessonScore(game: GameNo, left: number): number {
  const { pass, best } = SCALES[game];
  const capped = Math.min(best, Math.max(pass, left));
  return Math.round(5 + (5 * (capped - pass)) / (best - pass)) * 10;
}
