import { BottomTabBar, Tabs } from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSettings } from '../../lib/settings';
import { Icon } from '../../ui/Icon';
import { PlayerBar } from '../../ui/PlayerBar';
import { useColors } from '../../ui/theme';

export default function TabsLayout() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { t } = useSettings();
  return (
    <Tabs tabBar={(props) => <><PlayerBar /><BottomTabBar {...props} /></>} screenOptions={{
      headerShown: false, tabBarActiveTintColor: c.accent, tabBarInactiveTintColor: c.soft,
      tabBarStyle: { backgroundColor: c.card, borderTopColor: c.line, height: 60 + insets.bottom }, tabBarLabelStyle: { fontSize: 12, lineHeight: 16 },
      sceneStyle: { backgroundColor: c.bg },
    }}>
      <Tabs.Screen name="index" options={{ title: t('tabPrayer'), tabBarIcon: ({ color }) => <Icon name="prayer" color={String(color)} /> }} />
      <Tabs.Screen name="quran" options={{ title: t('tabQuran'), tabBarIcon: ({ color }) => <Icon name="quran" color={String(color)} /> }} />
      <Tabs.Screen name="hadith" options={{ title: t('tabHadith'), tabBarIcon: ({ color }) => <Icon name="hadith" color={String(color)} /> }} />
      <Tabs.Screen name="tasbeeh" options={{ title: t('tabTasbeeh'), tabBarIcon: ({ color }) => <Icon name="tasbeeh" color={String(color)} /> }} />
    </Tabs>
  );
}
