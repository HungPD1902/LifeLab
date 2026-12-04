import { router, useFocusEffect, type Href } from 'expo-router';
import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import GameDoanEmbed from './GameDoanEmbed';
import { games, type GameNumber } from './screens';

// Hosts one of the two HTML games inside the LifeLab lesson flow.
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

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: info.background }}>
      <View style={{ flex: 1, overflow: 'hidden' }}>
        {active && (
          <GameDoanEmbed
            game={info.folder}
            title={info.frameTitle}
            onContinue={onContinue}
            onBack={onBack}
            dom={{ style: { flex: 1 }, scrollEnabled: false }}
          />
        )}
      </View>
    </SafeAreaView>
  );
}
