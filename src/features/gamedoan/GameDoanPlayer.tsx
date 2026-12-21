import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { go } from '../../navigation';
import { useDemo } from '../../state/demo';
import GameDoanEmbed, { type GameEnd } from './GameDoanEmbed';
import { parseRun } from './result';
import { games, type GameNumber } from './screens';

// Hosts one of the four HTML games inside the LifeLab lesson flow.
export function GameDoanPlayer({ game }: { game: GameNumber }) {
  const info = games[game];
  const { completeLesson, claimReward } = useDemo();
  const [active, setActive] = useState(true);
  // The end popup's numbers for the game (see onResult below).
  const [end, setEnd] = useState<GameEnd | null>(null);
  useFocusEffect(
    useCallback(() => {
      setActive(true);
      // Unmount the frame on blur so timers, music and narration stop; a new frame starts a
      // new run, so the last run's popup is not sent to it.
      return () => {
        setActive(false);
        setEnd(null);
      };
    }, []),
  );
  const onContinue = useCallback(async () => {
    router.dismissTo('/skill-detail');
  }, []);
  // The game's back button leaves the lesson flow for "skill - chi tiết": back down the history
  // to it when it is there (so its own back still leads where it did), else in place of the game.
  // The last lesson (Bài 4) goes back to its own lesson page instead.
  const onBack = useCallback(async () => {
    if (game === 4)
      router.dismissTo({
        pathname: '/[screen]',
        params: { screen: 'lesson-4', title: 'An toàn khi có cháy' },
      });
    else router.dismissTo('/skill-detail');
  }, [game]);
  // Every finished run ends on the game's end popup (public/games/shared/end.js): "Hoàn thành"
  // with the score and the reward, or "Chưa hoàn thành". Its "Tiếp tục" opens the "Kết quả"
  // screen for that run, "Quay lại" leads back to the skill page, and "Chơi lại" restarts the
  // game in place without its tutorial.
  const lastRun = useRef('');
  // A finished (won) run completes this lesson and unlocks the next one.
  const onResult = useCallback(
    async (run: string) => {
      const result = parseRun(run);
      if (!result) return;
      if (result.won) completeLesson(game);
      // The reward is paid once, here; the popup and the result screen only show it.
      result.reward = claimReward(game, result.score, result.won);
      result.best = result.reward.best;
      lastRun.current = JSON.stringify(result);
      setEnd((prev) => ({
        id: (prev?.id ?? 0) + 1,
        won: result.won,
        score: result.score,
        stars: result.reward?.stars ?? 0,
        pieces: result.reward?.pieces ?? 0,
      }));
    },
    [completeLesson, claimReward, game],
  );
  const onOpenResult = useCallback(async () => {
    if (lastRun.current) go('result', { title: 'An toàn khi có cháy', run: lastRun.current }, true);
  }, []);

  const [edges, setEdges] = useState<[string, string]>([info.background, info.backgroundBottom]);
  const onEdges = useCallback(async (top: string, bottom: string) => setEdges([top, bottom]), []);
  const insets = useSafeAreaInsets();

  // Game 1 fills the whole screen and keeps its own controls clear of the bars.
  if (info.fullBleed)
    return (
      <View style={{ flex: 1, backgroundColor: info.background }}>
        {active && (
          <GameDoanEmbed
            game={info.folder}
            number={game}
            title={info.frameTitle}
            onContinue={onContinue}
            onResult={onResult}
            onBack={onBack}
            onOpenResult={onOpenResult}
            end={end}
            cover={info.background}
            insets={{ top: insets.top, bottom: insets.bottom }}
            dom={{ style: { flex: 1 }, scrollEnabled: false }}
          />
        )}
      </View>
    );

  return (
    // The bands behind the status bar and the home bar take the game's own edge colours, so the
    // game seems to run to the screen's edges while its content stays inside the safe area.
    <View style={{ flex: 1, backgroundColor: info.background }}>
      {/* Each band overlaps the game by 1px, so no hairline shows between them. */}
      <SafeAreaView
        edges={['top']}
        style={{ backgroundColor: edges[0], marginBottom: -1, zIndex: 1 }}
      />
      <SafeAreaView edges={['left', 'right']} style={{ flex: 1, overflow: 'hidden' }}>
        {active && (
          <GameDoanEmbed
            game={info.folder}
            number={game}
            title={info.frameTitle}
            onContinue={onContinue}
            onResult={onResult}
            onBack={onBack}
            onOpenResult={onOpenResult}
            end={end}
            onEdges={onEdges}
            cover={info.background}
            dom={{ style: { flex: 1 }, scrollEnabled: false }}
          />
        )}
      </SafeAreaView>
      {info.homeBand && (
        <SafeAreaView
          edges={['bottom']}
          style={{ backgroundColor: edges[1], marginTop: -1, zIndex: 1 }}
        />
      )}
    </View>
  );
}
