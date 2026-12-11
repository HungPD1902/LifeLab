import { Stack, usePathname } from 'expo-router';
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
import { PhoneFrame, PhoneInsets, usePhoneFrame } from '../components/phone-frame';

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Quicksand_300Light: require('../../assets/fonts/quicksand/Quicksand_300Light.ttf'),
    Quicksand_400Regular: require('../../assets/fonts/quicksand/Quicksand_400Regular.ttf'),
    Quicksand_500Medium: require('../../assets/fonts/quicksand/Quicksand_500Medium.ttf'),
    Quicksand_600SemiBold: require('../../assets/fonts/quicksand/Quicksand_600SemiBold.ttf'),
    Quicksand_700Bold: require('../../assets/fonts/quicksand/Quicksand_700Bold.ttf'),
    // Figma "Button new" labels: SN Pro ExtraBold (OFL, assets/fonts/sn-pro).
    SNPro_800ExtraBold: require('../../assets/fonts/sn-pro/SNPro_800ExtraBold.ttf'),
    Baloo2_400Regular,
    Baloo2_500Medium,
    Baloo2_600SemiBold,
    Baloo2_700Bold,
    ...Feather.font,
  });
  // Game 3 is drawn landscape (844×390), so it takes the whole width instead of the phone column.
  const wide = usePathname() === '/game-3';
  // Wide web windows show the app inside an iPhone 13 frame (the app runs in its iframe).
  const framed = usePhoneFrame();
  if (framed && !wide) return <PhoneFrame />;
  return (
    <FontReadyContext.Provider value={fontsLoaded}>
      <SafeAreaProvider>
        <PhoneInsets>
          <DemoProvider>
            <View style={{ flex: 1, backgroundColor: '#e8e8e8', alignItems: 'center' }}>
              <View
                style={{
                  flex: 1,
                  width: '100%',
                  maxWidth: Platform.OS === 'web' && !wide ? 430 : undefined,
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
        </PhoneInsets>
      </SafeAreaProvider>
    </FontReadyContext.Provider>
  );
}
