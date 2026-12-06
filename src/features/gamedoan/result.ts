// One finished game run, shown on the "Kết quả" screen. Every finished run (win or loss)
// opens that screen; the run travels as a JSON route param.
export type GameRun = {
  game: 1 | 2;
  won: boolean;
  /** Score out of 100. */
  score: number;
  best: number;
  /** The three stat tiles: [value, caption]. */
  stats: [string, string][];
};

type Payload = Record<string, unknown>;

const num = (data: Payload, key: string) =>
  typeof data[key] === 'number' ? (data[key] as number) : undefined;

const clock = (seconds: number) =>
  `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

/** Builds the run from a `lifelab:game:result` message; `best` is the best score before it. */
export function makeRun(game: 1 | 2, data: Payload, seconds: number, best: number): GameRun {
  const won = Boolean(data.won);
  const time = clock(Math.max(0, Math.round(num(data, 'elapsed') ?? seconds)));
  if (game === 1) {
    // Same score as the game's own course screen: share of hazards found, −10 per wrong tap.
    const found = num(data, 'found') ?? 0;
    const total = Math.max(1, num(data, 'total') ?? 1);
    const mistakes = num(data, 'mistakes') ?? 0;
    const score = Math.max(0, Math.round((found / total) * 100) - mistakes * 10);
    return {
      game,
      won,
      score,
      best: Math.max(best, score),
      stats: [
        [`${found}/${total}`, 'Nguy cơ tìm thấy'],
        [String(mistakes), 'Lần chạm nhầm'],
        [time, 'Thời gian'],
      ],
    };
  }
  // Game 2: skill points 0–3 (only counted on a win) and the moves left out of 30.
  const skill = won ? (num(data, 'score') ?? 0) : 0;
  const score = Math.round((skill / 3) * 100);
  return {
    game,
    won,
    score,
    best: Math.max(best, score),
    stats: [
      [`${skill}/3`, 'Điểm kỹ năng'],
      [String(num(data, 'moves') ?? 0), 'Lượt còn lại'],
      [time, 'Thời gian'],
    ],
  };
}

export function parseRun(value: string | undefined): GameRun | null {
  if (!value) return null;
  try {
    const run = JSON.parse(value) as GameRun;
    return run.game === 1 || run.game === 2 ? run : null;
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
} as const;
