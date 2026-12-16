import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { go } from '../../navigation';
import { useDemo } from '../../state/demo';
import GameDoanEmbed from './GameDoanEmbed';
import { parseRun } from './result';
import { games, type GameNumber } from './screens';

// Hosts one of the four HTML games inside the LifeLab lesson flow.
export function GameDoanPlayer({ game }: { game: GameNumber }) {
  const info = games[game];
  const { completeLesson, claimReward } = useDemo();
  const [active, setActive] = useState(true);
  useFocusEffect(
    useCallback(() => {
      setActive(true);
      // Unmount the frame on blur so timers, music and narration stop.
      return () => setActive(false);
    }, []),
  );
  const onContinue = useCallback(async () => {
    router.dismissTo('/skill-detail');
  }, []);
  // The game's back button leaves the lesson flow for "skill - chi tiết": back down the history
  // to it when it is there (so its own back still leads where it did), else in place of the game.
  const onBack = useCallback(async () => {
    router.dismissTo('/skill-detail');
  }, []);
  // Every finished run opens the "Kết quả" screen, after a moment on the game's last frame.
  const pending = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => clearTimeout(pending.current ?? undefined), []);
  // A finished (won) run completes this lesson and unlocks the next one.
  const onResult = useCallback(
    async (run: string) => {
      const result = parseRun(run);
      if (result?.won) completeLesson(game);
      if (pending.current) return;
      // The reward is paid once, here; the result screen only shows it.
      if (result) {
        result.reward = claimReward(game, result.score, result.won);
        result.best = result.reward.best;
        run = JSON.stringify(result);
      }
      pending.current = setTimeout(
        () => go('result', { title: 'An toàn khi có cháy', run }, true),
        1200,
      );
    },
    [completeLesson, claimReward, game],
  );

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
