import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { router, useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { placeName } from '../lib/placeName';
import { PRAYERS } from '../lib/prayer';
import { useSettings } from '../lib/settings';
import { usePrayerAlerts } from '../lib/usePrayerAlerts';
import { useSchedule } from '../lib/useSchedule';
import { CityScene } from '../ui/CityScene';
import { Icon } from '../ui/Icon';
import { QrCode } from '../ui/QrCode';
import { H, W } from '../ui/sceneKit';
import { DISPLAY, GOLD, NIGHT } from '../ui/theme';

const TAG = 'grand-ecran';
const canFill = () => Platform.OS === 'web' && !!document.fullscreenEnabled;

/** Grand écran : à laisser allumé sur la télé d'un salon, d'un café ou d'une mosquée. */
export default function BigScreen() {
  const { t, rtl } = useSettings();
  const insets = useSafeAreaInsets();
  const focused = useIsFocused();
  const { width: full, height: tall } = useWindowDimensions();
  const [width, height] = [full - insets.left - insets.right, tall - insets.top - insets.bottom];
  const { place, now, input, schedule, time, date, countdown, loading } = useSchedule();
  usePrayerAlerts(input, now);
  useEffect(() => {
    if (!focused) return;
    // Le navigateur coupe la veille allumée quand la page est cachée : on la redemande au retour.
    const on = () => { activateKeepAwakeAsync(TAG).catch(() => {}); };
    const back = () => { if (document.visibilityState === 'visible') on(); };
    on();
    if (Platform.OS === 'web') document.addEventListener('visibilitychange', back);
    return () => {
      if (Platform.OS === 'web') document.removeEventListener('visibilitychange', back);
      deactivateKeepAwake(TAG).catch(() => {});
    };
  }, [focused]);

  const wide = width > height * 1.05;
  const scene = wide ? Math.min((height * W) / H, width * 0.5) : Math.min(width, (height * 0.5 * W) / H);
  const panel = wide ? width - scene : width;
  const u = wide ? Math.min(height / 109, panel / 100) : Math.min((height - scene * (H / W)) / 82, width / 88);
  const size = (n: number, l = n * 1.25) => ({ fontSize: n * u, lineHeight: l * u });
  const row = { flexDirection: rtl ? 'row-reverse' : 'row' } as const;
  const city = placeName(place);

  return (
    <View style={[s.page, { flexDirection: wide ? row.flexDirection : 'column', paddingTop: insets.top, paddingBottom: insets.bottom, paddingLeft: insets.left, paddingRight: insets.right }]}>
      {focused && <StatusBar hidden />}
      <View style={{ width: scene, height: scene * (H / W), alignSelf: 'center' }}>
        <CityScene minute={Math.floor(now.getTime() / 60_000)} times={schedule ? schedule.today : null} active={focused} scale={scene / W} />
        {schedule && (
          <View style={[s.next, { height: (scene / W) * 116 }]}>
            <Text style={[s.gold, { fontSize: scene * 0.062, lineHeight: scene * 0.085 }]}>{t(schedule.next.name)}</Text>
            <Text style={[s.white, s.light, { fontSize: scene * 0.11, lineHeight: scene * 0.13 }]}>{countdown}</Text>
          </View>
        )}
      </View>
      <View style={[s.panel, { width: panel, paddingHorizontal: 6 * u, gap: (wide ? 2.2 : 1) * u }]}>
        <Text style={[s.gold, size(wide ? 5 : 4.4)]} numberOfLines={1}>{city ? `${city} · ${date(now)}` : date(now)}</Text>
        <Text style={[s.white, s.light, size(wide ? 19 : 13, wide ? 21 : 14)]}>{time(now)}</Text>
        {schedule ? (
          <View style={{ alignSelf: 'stretch' }}>
            {PRAYERS.map((p) => {
              const on = p === schedule.next.name;
              return (
                <View key={p} style={[s.row, row, { paddingHorizontal: 3 * u, paddingVertical: (wide ? 0.7 : 0.35) * u, borderRadius: 2 * u, backgroundColor: on ? GOLD : 'transparent' }]}>
                  <Text style={[on ? s.dark : s.white, { fontFamily: DISPLAY }, size(wide ? 5.4 : 5)]}>{t(p)}</Text>
                  <Text style={[on ? s.dark : s.white, s.digits, size(wide ? 5.4 : 5)]}>{time(on ? schedule.next.time : schedule.today[p])}</Text>
                </View>
              );
            })}
          </View>
        ) : (
          <Pressable accessibilityRole="button" onPress={() => router.push('/settings')} style={s.tap}>
            <Text style={[s.white, size(5)]}>{loading ? t('locating') : t('chooseCity')}</Text>
          </Pressable>
        )}
        <View style={[s.row, row, { alignSelf: 'stretch', gap: 3 * u, paddingHorizontal: 3 * u }]}>
          <View style={{ flex: 1 }}>
            <Text style={[s.gold, size(4), { textAlign: rtl ? 'right' : 'left' }]}>Worldwide Muslim App</Text>
            <Text style={[s.white, size(3), { textAlign: rtl ? 'right' : 'left' }]}>{t('scanMe')}</Text>
          </View>
          <QrCode size={(wide ? 17 : 13) * u} />
        </View>
      </View>
      <View style={[s.tools, { top: insets.top + 4, right: insets.right + 4 }]}>
        {canFill() && (
          <Pressable accessibilityRole="button" accessibilityLabel={t('fullScreen')} style={s.tool}
            onPress={() => { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}); }}>
            <Icon name="expand" color="#fff" />
          </Pressable>
        )}
        <Pressable accessibilityRole="button" accessibilityLabel={t('back')} style={s.tool} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}>
          <Icon name="stop" color="#fff" />
        </Pressable>
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: NIGHT[0], alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  next: { position: 'absolute', left: 0, right: 0, bottom: 4, alignItems: 'center', justifyContent: 'center' },
  panel: { alignItems: 'center', justifyContent: 'center', flexShrink: 1 },
  gold: { color: '#FFE9B8', fontFamily: DISPLAY },
  white: { color: '#fff' },
  dark: { color: '#231503', fontWeight: '700' },
  light: { fontWeight: '300', fontVariant: ['tabular-nums'] },
  digits: { fontVariant: ['tabular-nums'] },
  row: { alignItems: 'center', justifyContent: 'space-between' },
  tap: { minHeight: 48, justifyContent: 'center' },
  tools: { position: 'absolute', flexDirection: 'row', opacity: 0.6 },
  tool: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
});
