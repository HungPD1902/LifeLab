// Rewards of a finished game. "Sao" (leaderboard) and "mảnh" (the
// mascot's growth pieces) follow one rule: a run pays only what it adds to the lesson's best, so a
// lesson's stars always equal its best score and its pieces those of its best rating. Playing a
// lesson again to do better pays; repeating the same result does not. An unfinished run pays
// nothing and leaves the record alone.

import type { GameNo } from './scoring';

/** Best first; `from` is the lowest score of the rating. A finished run scores 50 or more. */
const RATINGS = [
  { label: 'Xuất sắc', from: 90 },
  { label: 'Tốt', from: 70 },
  { label: 'Hoàn thành', from: 0 },
];
/** Pieces for each rating, in the order of RATINGS. They grow with the lesson's cognitive level:
 *  recognising (1), connecting (2), applying to a new problem (3); lesson 4 tests all three. The
 *  first is the most a lesson pays, shown on its start screen. */
export const PIECES: Record<GameNo, number[]> = {
  1: [8, 6, 4],
  2: [12, 9, 6],
  3: [20, 15, 10],
  4: [15, 12, 8],
};

/** Pieces a mascot needs for stages 1, 2 and 3. One skill rated "Tốt" (42) reaches stage 2; just
 *  finishing every lesson of a four-skill group (4 × 28 = 112) reaches the last. */
export const MASCOT_STAGES = [0, 40, 100];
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
  game: GameNo,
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
  const worth = PIECES[game][tier];
  const stars = Math.max(0, score - (record?.stars ?? 0));
  const pieces = Math.max(0, worth - (record?.pieces ?? 0));
  const best = (record?.stars ?? 0) + stars;
  let note = '';
  if (record) {
    if (pieces) note = 'Kỷ lục mới! Bé nhận thêm sao và mảnh.';
    else if (stars) note = 'Kỷ lục mới! Bé nhận thêm sao.';
    else if (best >= 100) note = 'Bé đã đạt điểm tối đa của bài này!';
    else note = 'Vượt điểm tốt nhất để nhận thêm sao nhé!';
  }
  return {
    reward: { stars, pieces, rating, note, best },
    record: { stars: best, pieces: (record?.pieces ?? 0) + pieces },
  };
}
