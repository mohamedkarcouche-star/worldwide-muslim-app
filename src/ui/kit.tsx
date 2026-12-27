import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSettings } from '../lib/settings';
import { Icon } from './Icon';
import { DISPLAY, useColors } from './theme';

export function Button({ label, onPress, kind = 'primary' }: { label: string; onPress: () => void; kind?: 'primary' | 'plain' }) {
  const c = useColors();
  const primary = kind === 'primary';
  return (
    <Pressable accessibilityRole="button" onPress={onPress}
      style={({ pressed }) => [s.button, { backgroundColor: primary ? c.accent : 'transparent', borderColor: primary ? c.accent : c.line, opacity: pressed ? 0.75 : 1 }]}>
      <Text style={[s.buttonText, { color: primary ? c.onAccent : c.ink }]}>{label}</Text>
    </Pressable>
  );
}

export function Signature() {
  const c = useColors();
  return <Text style={[s.signature, { color: c.accent }]}>Designed by MK for the worldwide Muslim community</Text>;
}

export function BackBar({ title, right }: { title: string; right?: ReactNode }) {
  const c = useColors();
  const { t, rtl } = useSettings();
  return (
    <View style={[s.bar, { borderColor: c.line, flexDirection: rtl ? 'row-reverse' : 'row' }]}>
      <Pressable accessibilityRole="button" accessibilityLabel={t('back')} style={s.icon}
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}>
        <Icon name="back" color={c.ink} flip={rtl} />
      </Pressable>
      <Text numberOfLines={1} style={[s.title, { color: c.ink, textAlign: rtl ? 'right' : 'left' }]}>{title}</Text>
      {right}
    </View>
  );
}

export function TranslationToggle() {
  const c = useColors();
  const { settings, update, t } = useSettings();
  const on = settings.showTranslation;
  return (
    <Pressable accessibilityRole="switch" aria-checked={on} onPress={() => update({ showTranslation: !on })}
      style={[s.toggle, { borderColor: on ? c.accent : c.line }]}>
      <Text style={{ fontSize: 14, color: on ? c.accent : c.soft }}>{t('showTranslation')}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  signature: { fontSize: 14, lineHeight: 22, fontWeight: '600', letterSpacing: 0.3, textAlign: 'center', paddingVertical: 12 },
  toggle: { minHeight: 44, justifyContent: 'center', borderWidth: 1, borderRadius: 22, paddingHorizontal: 14, marginHorizontal: 8 },
  button: { minHeight: 48, paddingHorizontal: 20, borderRadius: 24, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontSize: 16, fontWeight: '600', textAlign: 'center' },
  bar: { alignItems: 'center', minHeight: 52, borderBottomWidth: StyleSheet.hairlineWidth, paddingHorizontal: 4 },
  icon: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, fontSize: 20, lineHeight: 30, fontFamily: DISPLAY },
});
