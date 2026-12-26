import { AmiriQuran_400Regular } from '@expo-google-fonts/amiri-quran/400Regular';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SettingsProvider } from '../lib/settings';
import { useColors } from '../ui/theme';

export default function RootLayout() {
  const c = useColors();
  const [loaded, failed] = useFonts({ AmiriQuran_400Regular });
  if (!loaded && !failed) return null;
  return (
    <SafeAreaProvider>
      <SettingsProvider>
        <StatusBar style="auto" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg } }} />
      </SettingsProvider>
    </SafeAreaProvider>
  );
}
