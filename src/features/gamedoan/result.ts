// One finished game run, shown on the "Kết quả" screen. Every finished run (win or loss)
// opens that screen; the run travels as a JSON route param.
import type { Reward } from './rewards';

export type GameRun = {
  game: 1 | 2 | 3 | 4;
  won: boolean;
  /** Score out of 100. */
  score: number;
  best: number;
  /** The three stat tiles: [value, caption]. */
  stats: [string, string][];
  /** What the run paid, for the games in rewards.ts. */
  reward?: Reward;
};

type Payload = Record<string, unknown>;

const num = (data: Payload, key: string) =>
  typeof data[key] === 'number' ? (data[key] as number) : undefined;

const clock = (seconds: number) =>
  `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

/** Builds the run from a `lifelab:game:result` message; `best` is the best score before it. */
export function makeRun(
  game: 1 | 2 | 3 | 4,
  data: Payload,
  seconds: number,
  best: number,
): GameRun {
  const won = Boolean(data.won);
  const time = clock(Math.max(0, Math.round(num(data, 'elapsed') ?? seconds)));
  if (game === 1) {
    // Scored on the time left when every hazard is found, in steps of 15 seconds: 1:30 → 100,
    // 1:15 → 90, 1:00 → 80, 0:45 → 70, 0:30 → 60, less → 50. Wrong taps and the hint already
    // cost seconds. A lost run scores its share of 50.
    const found = num(data, 'found') ?? 0;
    const total = Math.max(1, num(data, 'total') ?? 1);
    const mistakes = num(data, 'mistakes') ?? 0;
    const left = Math.max(0, num(data, 'left') ?? 0);
    const score = won
      ? Math.min(100, Math.max(50, 40 + Math.floor(left / 15) * 10))
      : Math.floor((found / total) * 50);
    return {
      game,
      won,
      score,
      best: Math.max(best, score),
      stats: [
        [`${found}/${total}`, 'Nguy cơ thấy'],
        [String(mistakes), 'Chạm nhầm'],
        [clock(left), 'Còn lại'],
      ],
    };
  }
  if (game === 4) {
    // Same as the quiz's own score: 10 points per correct answer.
    const total = num(data, 'total') ?? 10;
    const correct = num(data, 'correct') ?? 0;
    const score = Math.round((correct / Math.max(1, total)) * 100);
    return {
      game,
      won,
      score,
      best: Math.max(best, score),
      stats: [
        [`${correct}/${total}`, 'Câu đúng'],
        [String(total - correct), 'Câu chưa đúng'],
        [time, 'Thời gian'],
      ],
    };
  }
  if (game === 3) {
    // Same as the game's own "Chỉ số an toàn": 100, −10 per wrong choice.
    const mistakes = num(data, 'mistakes') ?? 0;
    const total = num(data, 'total') ?? 5;
    const score = Math.max(0, 100 - mistakes * 10);
    return {
      game,
      won,
      score,
      best: Math.max(best, score),
      stats: [
        [`${total}/${total}`, 'Tình huống'],
        [String(mistakes), 'Lần chọn sai'],
        [time, 'Thời gian'],
      ],
    };
  }
  // Game 2: same as the game's own score, counted on a win only: 100 for the shortest 29
  // steps, −10 per extra step, out of 34 shared moves.
  const total = num(data, 'total') ?? 34;
  const left = num(data, 'moves') ?? 0;
  const score = won ? Math.max(0, Math.min(100, num(data, 'score') ?? 0)) : 0;
  return {
    game,
    won,
    score,
    best: Math.max(best, score),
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

/** Texts of the result screen for each game's lesson. */
export const runTexts = {
  1: {
    lesson: 'Bài 1: Nhận biết',
    learned: ['Nhận biết các nguy cơ gây cháy trong nhà.', 'Biết cách phòng tránh cháy nổ.'],
    review: 'Bạn có thể xem lại các nguy cơ chưa tìm thấy.',
  },
  2: {
    lesson: 'Bài 2: Kỹ năng thoát hiểm cơ bản',
    learned: [
      'Học được các kỹ năng thoát hiểm',
      'Lựa chọn hành động an toàn trong tình huống cháy.',
    ],
    review: 'Bạn có thể xem lại các tình huống chưa chọn đúng.',
  },
  3: {
    lesson: 'Bài 3: Xử lý tình huống',
    learned: [
      'Giữ cửa đóng, chặn khe cửa bằng khăn ẩm khi ngoài có khói.',
      'Gọi 114, báo rõ địa chỉ và cúi thấp người khi di chuyển.',
    ],
    review: 'Bạn có thể chơi lại để chọn đúng ngay từ lần đầu.',
  },
  4: {
    lesson: 'Bài 4: Kiểm tra kiến thức',
    learned: [
      'Nhận diện nguy cơ gây cháy, chọn đường thoát hiểm và gọi 114 đúng cách.',
      'Xử lý an toàn khi có khói trong căn hộ.',
    ],
    review: 'Bạn có thể chơi lại để xem lại các câu chưa đúng.',
  },
} as const;
