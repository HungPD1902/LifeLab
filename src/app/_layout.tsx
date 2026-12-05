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
    'LifeLabRounded-Light': require('../../assets/fonts/LifeLabRounded-Light.ttf'),
    'LifeLabRounded-Regular': require('../../assets/fonts/LifeLabRounded-Regular.ttf'),
    'LifeLabRounded-Medium': require('../../assets/fonts/LifeLabRounded-Medium.ttf'),
    'LifeLabRounded-SemiBold': require('../../assets/fonts/LifeLabRounded-SemiBold.ttf'),
    'LifeLabRounded-Bold': require('../../assets/fonts/LifeLabRounded-Bold.ttf'),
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
              />
            </View>
          </View>
        </DemoProvider>
      </SafeAreaProvider>
    </FontReadyContext.Provider>
  );
}
