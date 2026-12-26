import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, G, Path, RadialGradient, Stop } from 'react-native-svg';
import { useSettings } from '../../lib/settings';
import { current, DHIKR, GOALS, isComplete, START, tap, total, undo, type DhikrId, type Tasbeeh, type TasbeehMode } from '../../lib/tasbeeh';
import { Button } from '../../ui/kit';
import { ArcadeHeader } from '../../ui/ornaments';
import { ARABIC, DISPLAY, EMERALD, GARNET, GOLD, useColors } from '../../ui/theme';

const KEY = 'tasbeeh.v1';
const MODES: TasbeehMode[] = ['prayer', ...(Object.keys(DHIKR) as DhikrId[])];

/** Collier de perles : les grains comptés deviennent de l'or. */
function Beads({ done, of }: { done: number; of: number }) {
  const c = useColors();
  const n = of || 33;
  const lit = of ? done : done === 0 ? 0 : ((done - 1) % 33) + 1;
  const r = n > 40 ? 3.7 : 10;
  return (
    <Svg width={300} height={336} viewBox="-150 -142 300 336" aria-hidden>
      <Defs>
        {[['gold', '#FFF0BF', GOLD], ['garnet', '#E0707F', GARNET], ['emerald', '#6FD3B8', EMERALD]].map(([id, from, to]) => (
          <RadialGradient key={id} id={id} cx="35%" cy="30%" r="75%"><Stop offset="0" stopColor={from} /><Stop offset="1" stopColor={to} /></RadialGradient>
        ))}
      </Defs>
      <Circle r={126} fill="none" stroke={c.soft} strokeWidth={1.5} />
      {Array.from({ length: n }, (_, i) => {
        // Départ en bas, de part et d'autre du pompon, dans le sens des aiguilles d'une montre.
        const a = Math.PI / 2 + ((i + 1) / (n + 1)) * 2 * Math.PI;
        const on = i < lit;
        return <Circle key={i} cx={126 * Math.cos(a)} cy={126 * Math.sin(a)} r={i === lit - 1 ? r * 1.3 : r} fill={`url(#${on ? 'gold' : i % 11 === 10 ? 'emerald' : 'garnet'})`} opacity={on ? 1 : 0.8} />;
      })}
      <G stroke={GOLD} strokeWidth={2} strokeLinecap="round">
        <Path d="M0 126C-7 133 -7 146 0 152C7 146 7 133 0 126Z" fill="url(#emerald)" />
        <Path d="M-7 156H7M-6 160L-9 190M-2 160L-3 192M2 160L3 192M6 160L9 190" />
      </G>
    </Svg>
  );
}

export default function TasbeehScreen() {
  const c = useColors();
  const { t, rtl } = useSettings();
  const [state, setState] = useState<Tasbeeh | null>(null);
  useEffect(() => {
    AsyncStorage.getItem(KEY).then((raw) => setState({ ...START, ...(raw ? JSON.parse(raw) : {}) })).catch(() => setState(START));
  }, []);
  useEffect(() => { if (state) AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {}); }, [state]);
  if (!state) return null;

  const step = current(state);
  const { ar, latin } = DHIKR[step.dhikr];
  const complete = isComplete(state);
  const onTap = () => {
    const next = tap(state);
    setState(next);
    if (Platform.OS === 'web') navigator.vibrate?.(isComplete(next) ? 120 : 12);
    else if (isComplete(next)) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    else (current(next).done === 0 ? Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy) : Haptics.selectionAsync()).catch(() => {});
  };
  const chip = (key: string, label: string, on: boolean, onPress: () => void) => (
    <Pressable key={key} accessibilityRole="radio" accessibilityState={{ selected: on }} onPress={onPress}
      style={[s.chip, { borderColor: on ? c.accent : c.line, backgroundColor: on ? c.glow : c.card }]}>
      <Text style={{ fontSize: 15, color: on ? c.accent : c.ink, fontWeight: on ? '700' : '400' }}>{label}</Text>
    </Pressable>
  );
  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 28 }}>
      <ArcadeHeader title={t('tabTasbeeh')} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips}>
        {MODES.map((m) => chip(m, m === 'prayer' ? t('afterPrayer') : rtl ? DHIKR[m].ar : DHIKR[m].latin, m === state.mode,
          () => { if (m !== state.mode) setState({ ...state, mode: m, count: 0, rounds: 0 }); }))}
      </ScrollView>
      <Pressable accessibilityRole="button" accessibilityLabel={`${latin}, ${step.done}. ${t('tapToCount')}`} onPress={onTap}
        style={({ pressed }) => [s.pad, { transform: [{ scale: pressed ? 0.985 : 1 }] }]}>
        <Text style={[s.ar, { color: c.ink }]}>{ar}</Text>
        {!rtl && <Text style={[s.latin, { color: c.soft }]}>{latin}</Text>}
        <View style={s.ring}>
          <Beads done={step.done} of={step.of} />
          <View style={s.center}>
            <Text accessibilityLiveRegion="polite" style={[s.count, { color: complete ? c.accent : c.ink }]}>{step.done}</Text>
            {step.of > 0 && <Text style={{ color: c.soft, fontSize: 17 }}>/ {step.of}</Text>}
          </View>
        </View>
        <Text style={[s.hint, { color: complete ? c.accent : c.soft, fontWeight: complete ? '700' : '400' }]}>{t(complete ? 'complete' : 'tapToCount')}</Text>
      </Pressable>
      <View style={s.foot}>
        {total(state) > 0 && <Text style={[s.rounds, { color: c.ink }]}>{t('rounds', { n: state.rounds })}</Text>}
        {state.mode !== 'prayer' && (
          <View style={s.goals}>
            <Text style={{ color: c.soft, fontSize: 15 }}>{t('goal')}</Text>
            {GOALS.map((g) => chip(String(g), g ? String(g) : t('free'), g === state.goal, () => { if (g !== state.goal) setState({ ...state, goal: g, count: 0, rounds: 0 }); }))}
          </View>
        )}
        <View style={s.goals}>
          <Button kind="plain" label={t('undo')} onPress={() => setState(undo(state))} />
          <Button kind="plain" label={t('reset')} onPress={() => setState({ ...state, count: 0, rounds: 0 })} />
        </View>
      </View>
    </ScrollView>
  );
}
const s = StyleSheet.create({
  chips: { gap: 8, paddingHorizontal: 16, paddingTop: 12, flexGrow: 1, justifyContent: 'center' },
  chip: { minHeight: 44, borderWidth: 1, borderRadius: 22, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center' },
  pad: { alignItems: 'center', paddingTop: 12, paddingBottom: 8, userSelect: 'none' },
  ar: { fontFamily: ARABIC, fontSize: 32, lineHeight: 70, textAlign: 'center', writingDirection: 'rtl' },
  latin: { fontSize: 17 },
  ring: { width: 300, height: 336, marginTop: 10 },
  center: { position: 'absolute', top: 0, left: 0, right: 0, height: 284, alignItems: 'center', justifyContent: 'center' },
  count: { fontFamily: DISPLAY, fontSize: 76, lineHeight: 96 },
  hint: { fontSize: 16, marginTop: 6 },
  foot: { alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingTop: 10 },
  rounds: { fontSize: 16 },
  goals: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'center' },
});
