import { Redirect } from 'expo-router';

// Older links opened the imported screen set here; game 1 now opens directly.
export default function GameDoanPlayRoute() {
  return <Redirect href="/game" />;
}
