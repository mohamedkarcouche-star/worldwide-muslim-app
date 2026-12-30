import { AmiriQuran_400Regular } from '@expo-google-fonts/amiri-quran/400Regular';
import { ReemKufi_600SemiBold } from '@expo-google-fonts/reem-kufi/600SemiBold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SettingsProvider } from '../lib/settings';
import { AdhanBanner } from '../ui/AdhanBanner';
import { useColors } from '../ui/theme';

// Garde le logo jusqu'au premier écran, au lieu d'un écran blanc ; 10 s au plus, quoi qu'il arrive.
SplashScreen.preventAutoHideAsync().catch(() => {});
setTimeout(() => SplashScreen.hideAsync().catch(() => {}), 10_000);
/** Affiché seulement quand les réglages sont lus. */
function Ready() {
  useEffect(() => { SplashScreen.hideAsync().catch(() => {}); }, []);
  return null;
}

export default function RootLayout() {
  const c = useColors();
  const [loaded, failed] = useFonts({ AmiriQuran_400Regular, ReemKufi_600SemiBold });
  if (!loaded && !failed) return null;
  return (
    <SafeAreaProvider>
      <SettingsProvider>
        <StatusBar style="auto" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg } }} />
        <AdhanBanner />
        <Ready />
      </SettingsProvider>
    </SafeAreaProvider>
  );
}
