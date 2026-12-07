import { router, type Href } from 'expo-router';
import { Card, Gap, Screen, T } from '../../components/ui';
import { DesignProvider } from '../../design-system/theme';
import { games } from '../../features/gamedoan/screens';
import { back } from '../../navigation';

export default function GameDoanGallery() {
  return (
    <DesignProvider screen="skills">
      <Screen title="Game An toàn khi có cháy" onBack={() => back('skills')}>
        <T muted>Bốn game nối tiếp trong kỹ năng An toàn khi có cháy.</T>
        <Gap />
        {([1, 2, 3, 4] as const).map((n) => (
          <Card
            key={n}
            label={`Game ${n} · ${games[n].title}`}
            onPress={() => router.push(games[n].route as Href)}
            style={{ marginBottom: 10 }}
          >
            <T muted size={11}>
              Bài {n} · Game {n}
            </T>
            <T bold>{games[n].title}</T>
            <T muted size={12}>
              {games[n].description}
            </T>
          </Card>
        ))}
      </Screen>
    </DesignProvider>
  );
}
