// Rewards of a finished game. "Sao" (leaderboard) follow the score, 1 point = 1 star; "mảnh"
// (the mascot's growth pieces) follow the rating. A replay pays only what it adds to the best
// run so far; a run that adds nothing pays a few stars, a limited number of times a day.

export type Rating = { label: string; from: number };
/** Best first; `from` is the lowest score of the rating. */
const RATINGS: Rating[] = [
  { label: 'Xuất sắc', from: 90 },
  { label: 'Tốt', from: 70 },
  { label: 'Hoàn thành', from: 50 },
  { label: 'Cần cải thiện', from: 0 },
];
/** Pieces for each rating, in the order of RATINGS; the first is the reward shown on the lesson's
 *  start screen. */
export const PIECES: Record<number, number[]> = {
  1: [8, 6, 4, 2],
  2: [12, 9, 6, 2],
  3: [20, 15, 10, 2],
  4: [15, 12, 8, 2],
};

/** Pieces a mascot needs for stages 1, 2 and 3. */
export const MASCOT_STAGES = [0, 80, 200];
/** The stage reached with `pieces`, and the pieces of the next one (of the last one at the end). */
export function mascotStage(pieces: number): { stage: number; target: number } {
  const stage = MASCOT_STAGES.filter((from) => pieces >= from).length;
  return { stage, target: MASCOT_STAGES[Math.min(stage, MASCOT_STAGES.length - 1)] };
}

const CHEER_STARS = 5;
const CHEERS_PER_DAY = 3;

/** What one game has paid so far. */
export type RewardRecord = { stars: number; pieces: number; day: string; cheers: number };
export type Reward = { stars: number; pieces: number; rating: string; note: string };

/** The reward of a run scoring `score`, and the game's record after it. */
export function rewardFor(
  game: number,
  score: number,
  record: RewardRecord | undefined,
  day: string,
): { reward: Reward; record: RewardRecord } {
  const tier = RATINGS.findIndex((r) => score >= r.from);
  const rating = RATINGS[tier].label;
  const paid = record ?? { stars: 0, pieces: 0, day, cheers: 0 };
  const stars = Math.max(0, score - paid.stars);
  const pieces = Math.max(0, PIECES[game][tier] - paid.pieces);
  if (stars || pieces)
    return {
      reward: {
        stars,
        pieces,
        rating,
        note: !record
          ? ''
          : stars
            ? 'Kỷ lục mới! Bé nhận thêm phần thưởng.'
            : 'Bé tiến bộ rồi! Nhận thêm mảnh nhé.',
      },
      record: { ...paid, stars: paid.stars + stars, pieces: paid.pieces + pieces },
    };
  const cheers = paid.day === day ? paid.cheers : 0;
  if (cheers >= CHEERS_PER_DAY)
    return {
      reward: { stars: 0, pieces: 0, rating, note: 'Hôm nay bé đã nhận hết sao khích lệ.' },
      record: paid,
    };
  return {
    reward: { stars: CHEER_STARS, pieces: 0, rating, note: 'Sao khích lệ vì bé đã luyện tập lại.' },
    record: { ...paid, day, cheers: cheers + 1 },
  };
}
