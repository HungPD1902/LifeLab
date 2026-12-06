import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Platform, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DemoProvider } from '../state/demo';
import Feather from '@expo/vector-icons/Feather';
import { useFonts } from 'expo-font';
import {
  Baloo2_400Regular,
  Baloo2_500Medium,
  Baloo2_600SemiBold,
  Baloo2_700Bold,
} from '@expo-google-fonts/baloo-2';
import { FontReadyContext } from '../design-system/theme';

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    'LifeLabRounded-Regular': require('../../assets/fonts/LifeLabRounded-Regular.ttf'),
    Baloo2_400Regular,
    Baloo2_500Medium,
    Baloo2_600SemiBold,
    Baloo2_700Bold,
    ...Feather.font,
  });
  return (
    <FontReadyContext.Provider value={fontsLoaded}>
      <SafeAreaProvider>
        <DemoProvider>
          <View style={{ flex: 1, backgroundColor: '#e8e8e8', alignItems: 'center' }}>
            <View
              style={{
                flex: 1,
                width: '100%',
                maxWidth: Platform.OS === 'web' ? 430 : undefined,
                backgroundColor: '#fff',
              }}
            >
              <StatusBar style="dark" />
              <Stack
                screenOptions={{
                  headerShown: false,
                  contentStyle: { backgroundColor: '#fff' },
                  animation: Platform.OS === 'web' ? 'none' : 'slide_from_right',
                }}
              >
                {/* Tab screens animate only their content when switching tabs (Screen in ui.tsx). */}
                <Stack.Screen name="home" options={{ animation: 'none' }} />
                <Stack.Screen name="skills" options={{ animation: 'none' }} />
                <Stack.Screen name="classes" options={{ animation: 'none' }} />
              </Stack>
            </View>
          </View>
        </DemoProvider>
      </SafeAreaProvider>
    </FontReadyContext.Provider>
  );
}
