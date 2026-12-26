import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ringAgain, stopRinging, useRinging } from '../lib/adhan';
import { useSettings } from '../lib/settings';
import { Lantern } from './ornaments';
import { DISPLAY, GOLD, NIGHT } from './theme';

const Action = ({ label, onPress, plain }: { label: string; onPress: () => void; plain?: boolean }) => (
  <Pressable accessibilityRole="button" onPress={onPress} style={[s.action, !plain && { backgroundColor: GOLD }]}>
    <Text style={{ fontSize: 15, fontWeight: '600', color: plain ? '#FFF3D6' : '#231503' }}>{label}</Text>
  </Pressable>
);

/** Rappel affiché dans l'application quand l'adhan sonne. */
export function AdhanBanner() {
  const r = useRinging();
  const { t } = useSettings();
  const insets = useSafeAreaInsets();
  if (r.status === 'idle') return null;
  return (
    <View accessibilityRole="alert" style={[s.wrap, { top: insets.top + 8 }]}>
      <Lantern width={34} lit line={GOLD} />
      <Text style={s.title}>{r.prayer ? t('alertTime', { p: t(r.prayer) }) : t(r.sound === 'beep' ? 'alertBeep' : r.sound === 'makkah' ? 'alertMakkah' : 'alertMadinah')}</Text>
      {r.status === 'blocked' && <Action label={t('listen')} onPress={ringAgain} />}
      <Action label={t('stop')} onPress={stopRinging} plain={r.status === 'blocked'} />
    </View>
  );
}
const s = StyleSheet.create({
  wrap: {
    position: 'absolute', left: 10, right: 10, maxWidth: 620, marginHorizontal: 'auto', flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10,
    padding: 12, borderRadius: 24, borderWidth: 1, borderColor: GOLD, backgroundColor: NIGHT[1],
  },
  action: { minHeight: 44, paddingHorizontal: 16, borderRadius: 22, borderWidth: 1, borderColor: GOLD, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, minWidth: 120, color: '#FFF3D6', fontFamily: DISPLAY, fontSize: 18, lineHeight: 26 },
});
