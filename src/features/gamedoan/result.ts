// One finished game run, shown on the "Kết quả" screen. Every finished run (win or loss)
// opens that screen; the run travels as a JSON route param.
import type { Reward } from './rewards';

export type GameRun = {
  game: 1 | 2 | 3 | 4;
  won: boolean;
  /** Score out of 100. */
  score: number;
  /** Best score of the lesson, from its reward record (GameDoanPlayer fills it in). */
  best: number;
  /** The three stat tiles: [value, caption]. */
  stats: [string, string][];
  /** What the run paid (rewards.ts). */
  reward?: Reward;
};

type Payload = Record<string, unknown>;

const num = (data: Payload, key: string) =>
  typeof data[key] === 'number' ? (data[key] as number) : undefined;

const clock = (seconds: number) =>
  `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

/** Builds the run from a `lifelab:game:result` message. */
export function makeRun(game: 1 | 2 | 3 | 4, data: Payload, seconds: number): GameRun {
  const won = Boolean(data.won);
  const time = clock(Math.max(0, Math.round(num(data, 'elapsed') ?? seconds)));
  if (game === 1) {
    // Scored on the time left when every hazard is found, in steps of 15 seconds: 1:30 → 100,
    // 1:15 → 90, 1:00 → 80, 0:45 → 70, 0:30 → 60, less → 50. Wrong taps and the hint already
    // cost seconds. Out of time is an unfinished run: 0.
    const found = num(data, 'found') ?? 0;
    const total = Math.max(1, num(data, 'total') ?? 1);
    const mistakes = num(data, 'mistakes') ?? 0;
    const left = Math.max(0, num(data, 'left') ?? 0);
    const score = won ? Math.min(100, Math.max(50, 40 + Math.floor(left / 15) * 10)) : 0;
    return {
      game,
      won,
      score,
      best: 0,
      stats: [
        [`${found}/${total}`, 'Nguy cơ thấy'],
        [String(mistakes), 'Chạm nhầm'],
        [clock(left), 'Còn lại'],
      ],
    };
  }
  if (game === 4) {
    // Same as the quiz's own score: 10 points per correct answer; finished from 3 correct.
    const total = num(data, 'total') ?? 10;
    const correct = num(data, 'correct') ?? 0;
    const score = Math.round((correct / Math.max(1, total)) * 100);
    return {
      game,
      won,
      score,
      best: 0,
      stats: [
        [`${correct}/${total}`, 'Câu đúng'],
        [String(total - correct), 'Câu chưa đúng'],
        [time, 'Thời gian'],
      ],
    };
  }
  if (game === 3) {
    // 5 lives, one lost per wrong choice: 100 with all five left, −10 per lost life, 60 with
    // one. No life left is an unfinished run: 0.
    const mistakes = num(data, 'mistakes') ?? 0;
    const total = num(data, 'total') ?? 5;
    const done = num(data, 'done') ?? total;
    const score = won ? Math.max(0, 100 - mistakes * 10) : 0;
    return {
      game,
      won,
      score,
      best: 0,
      stats: [
        [`${done}/${total}`, 'Tình huống'],
        [String(mistakes), 'Lần chọn sai'],
        [time, 'Thời gian'],
      ],
    };
  }
  // Game 2: same as the game's own score, counted on a win only: 100 for the shortest 29
  // steps, −10 per extra step, never below 50, out of 36 shared moves.
  const total = num(data, 'total') ?? 36;
  const left = num(data, 'moves') ?? 0;
  const score = won ? Math.max(0, Math.min(100, num(data, 'score') ?? 0)) : 0;
  return {
    game,
    won,
    score,
    best: 0,
    stats: [
      [`${total - left}/${total}`, 'Bước đã đi'],
      [String(left), 'Lượt còn lại'],
      [time, 'Thời gian'],
    ],
  };
}

export function parseRun(value: string | undefined): GameRun | null {
  if (!value) return null;
  try {
    const run = JSON.parse(value) as GameRun;
    return [1, 2, 3, 4].includes(run.game) ? run : null;
  } catch {
    return null;
  }
}
