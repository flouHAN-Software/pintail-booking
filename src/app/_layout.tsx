import { Gloock_400Regular } from '@expo-google-fonts/gloock';
import {
  SchibstedGrotesk_400Regular,
  SchibstedGrotesk_500Medium,
  SchibstedGrotesk_600SemiBold,
  SchibstedGrotesk_700Bold,
} from '@expo-google-fonts/schibsted-grotesk';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Shell } from '@/components/Shell';
import { WebGlobals } from '@/components/WebGlobals';
import { BookingsProvider } from '@/lib/bookings';
import { DemoProvider } from '@/lib/demo';
import { PrefsProvider, usePrefs } from '@/lib/prefs';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Gloock_400Regular,
    SchibstedGrotesk_400Regular,
    SchibstedGrotesk_500Medium,
    SchibstedGrotesk_600SemiBold,
    SchibstedGrotesk_700Bold,
  });
  if (!loaded && !error) return null;
  return (
    <SafeAreaProvider>
      <PrefsProvider>
        <DemoProvider>
          <BookingsProvider>
            <Ready />
          </BookingsProvider>
        </DemoProvider>
      </PrefsProvider>
    </SafeAreaProvider>
  );
}

// Waits for saved preferences so the first frame already has the right theme and language.
function Ready() {
  const { ready, scheme } = usePrefs();
  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);
  if (!ready) return null;
  return (
    <>
      <WebGlobals />
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Shell />
    </>
  );
}
