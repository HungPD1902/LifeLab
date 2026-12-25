// One finished game run, shown on the "Kết quả" screen. Every finished run (win or loss)
// opens that screen; the run travels as a JSON route param.
import type { Reward } from './rewards';
import { lessonScore } from './scoring';

export type GameRun = {
  game: 1 | 2 | 3 | 4;
  won: boolean;
  /** Score out of 100 (scoring.ts); 0 for an unfinished run. */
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
    // Scored on the time left when every hazard is found; wrong taps already cost seconds.
    const found = num(data, 'found') ?? 0;
    const total = Math.max(1, num(data, 'total') ?? 1);
    const mistakes = num(data, 'mistakes') ?? 0;
    const left = Math.max(0, num(data, 'left') ?? 0);
    const score = won ? lessonScore(1, left) : 0;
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
    // Scored on the correct answers: 10 points each, finished from 5 of the 10.
    const total = num(data, 'total') ?? 10;
    const correct = num(data, 'correct') ?? 0;
    const score = won ? lessonScore(4, correct) : 0;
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
    // Scored on the lives left of 5, one lost per wrong choice; none left is an unfinished run.
    const mistakes = num(data, 'mistakes') ?? 0;
    const total = num(data, 'total') ?? 5;
    const done = num(data, 'done') ?? total;
    const score = won ? lessonScore(3, 5 - mistakes) : 0;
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
  // Game 2: scored on the moves left of the 36 shared by its three maps.
  const total = num(data, 'total') ?? 36;
  const left = num(data, 'moves') ?? 0;
  const score = won ? lessonScore(2, left) : 0;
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
