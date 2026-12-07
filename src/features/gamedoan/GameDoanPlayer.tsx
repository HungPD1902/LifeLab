import { router, useFocusEffect, type Href } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { go } from '../../navigation';
import GameDoanEmbed from './GameDoanEmbed';
import { games, type GameNumber } from './screens';

// Hosts one of the three HTML games inside the LifeLab lesson flow.
export function GameDoanPlayer({ game }: { game: GameNumber }) {
  const info = games[game];
  const [active, setActive] = useState(true);
  useFocusEffect(
    useCallback(() => {
      setActive(true);
      // Unmount the frame on blur so timers, music and narration stop.
      return () => setActive(false);
    }, []),
  );
  const onContinue = useCallback(async () => {
    router.replace(info.next as Href);
  }, [info.next]);
  const onBack = useCallback(async () => {
    router.replace(info.lesson as Href);
  }, [info.lesson]);
  // Every finished run opens the "Kết quả" screen, after a moment on the game's last frame.
  const pending = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => clearTimeout(pending.current ?? undefined), []);
  const onResult = useCallback(async (run: string) => {
    if (pending.current) return;
    pending.current = setTimeout(
      () => go('result', { title: 'An toàn khi có cháy', run }, true),
      1200,
    );
  }, []);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: info.background }}>
      <View style={{ flex: 1, overflow: 'hidden' }}>
        {active && (
          <GameDoanEmbed
            game={info.folder}
            number={game}
            title={info.frameTitle}
            onContinue={onContinue}
            onResult={onResult}
            onBack={onBack}
            dom={{ style: { flex: 1 }, scrollEnabled: false }}
          />
        )}
      </View>
    </SafeAreaView>
  );
}
