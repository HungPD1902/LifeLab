// Rewards of a finished game, as set out in the project report (section 2.4.3, tables 2.8 and
// 2.9). "Sao" (leaderboard): only the points above the lesson's best score, so a lesson's stars
// always equal its best score. "Mảnh" (the mascot's growth pieces): by rating, once, the first
// time the lesson is finished. An unfinished run pays nothing and leaves the best score alone.

type Rating = { label: string; from: number };
/** Best first; `from` is the lowest score of the rating. Only Bài 4 can finish below 50. */
const RATINGS: Rating[] = [
  { label: 'Xuất sắc', from: 90 },
  { label: 'Tốt', from: 70 },
  { label: 'Hoàn thành', from: 50 },
  { label: 'Cần cải thiện', from: 0 },
];
/** Pieces for each rating, in the order of RATINGS; the first is the reward shown on the lesson's
 *  start screen. */
export const PIECES: Record<number, number[]> = {
  1: [8, 6, 4],
  2: [12, 9, 6],
  3: [20, 15, 10],
  4: [15, 12, 8, 5],
};

/** Pieces a mascot needs for stages 1, 2 and 3. */
export const MASCOT_STAGES = [0, 80, 200];
/** The stage reached with `pieces`, and the pieces of the next one (of the last one at the end). */
export function mascotStage(pieces: number): { stage: number; target: number } {
  const stage = MASCOT_STAGES.filter((from) => pieces >= from).length;
  return { stage, target: MASCOT_STAGES[Math.min(stage, MASCOT_STAGES.length - 1)] };
}

/** What a finished lesson has paid so far: `stars` is also its best score. */
export type RewardRecord = { stars: number; pieces: number };
export type Reward = { stars: number; pieces: number; rating: string; note: string; best: number };

/** The reward of a run scoring `score`, and the lesson's record after it. */
export function rewardFor(
  game: number,
  score: number,
  finished: boolean,
  record: RewardRecord | undefined,
): { reward: Reward; record: RewardRecord | undefined } {
  if (!finished)
    return {
      reward: {
        stars: 0,
        pieces: 0,
        rating: 'Chưa hoàn thành',
        note: 'Bé hãy hoàn thành bài để nhận sao và mảnh nhé!',
        best: record?.stars ?? 0,
      },
      record,
    };
  const tier = RATINGS.findIndex((r) => score >= r.from);
  const rating = RATINGS[tier].label;
  if (!record) {
    const pieces = PIECES[game][tier] ?? 0;
    return {
      reward: { stars: score, pieces, rating, note: '', best: score },
      record: { stars: score, pieces },
    };
  }
  const stars = Math.max(0, score - record.stars);
  const best = record.stars + stars;
  return {
    reward: {
      stars,
      pieces: 0,
      rating,
      note: stars
        ? 'Kỷ lục mới! Bé nhận thêm sao.'
        : best >= 100
          ? 'Bé đã đạt điểm tối đa của bài này!'
          : 'Vượt điểm tốt nhất để nhận thêm sao nhé!',
      best,
    },
    record: { ...record, stars: best },
  };
}
