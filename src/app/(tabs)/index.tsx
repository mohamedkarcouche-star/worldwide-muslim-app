import { router, useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { ActivityIndicator, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PRAYERS, type PrayerName } from '../../lib/prayer';
import { useSettings } from '../../lib/settings';
import { usePrayerAlerts } from '../../lib/usePrayerAlerts';
import { useSchedule } from '../../lib/useSchedule';
import { methodName } from '../mosque';
import { Icon } from '../../ui/Icon';
import { Button, Signature } from '../../ui/kit';
import { NewsCard } from '../../ui/NewsCard';
import { Qibla } from '../../ui/Qibla';
import { CityScene, useAnimated } from '../../ui/CityScene';
import { H, W } from '../../ui/sceneKit';
import { Arcade, HangingLantern } from '../../ui/ornaments';
import { PrayerRow } from '../../ui/PrayerRow';
import { DISPLAY, NIGHT, useColors } from '../../ui/theme';

export default function PrayerScreen() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const scene = Math.min(width, 560);
  const k = scene / W;
  const focused = useIsFocused();
  const { settings, t, rtl } = useSettings();
  const { place, error, loading, refresh, now, method, input, schedule, time, countdown } = useSchedule();
  const minute = Math.floor(now.getTime() / 60_000);
  const animated = useAnimated(minute) && focused;
  const [open, setOpen] = useState<PrayerName | null>(null);
  usePrayerAlerts(input, now);
  const row = { flexDirection: rtl ? 'row-reverse' : 'row' } as const;
  const align = { textAlign: rtl ? 'right' : 'left' } as const;

  const calendar = <Button kind="plain" label={t('calendar')} onPress={() => router.push('/calendar')} />;

  const openMosques = () => {
    if (!place) return;
    const at = `${place.latitude},${place.longitude}`;
    Linking.openURL(Platform.OS === 'ios' ? `https://maps.apple.com/?q=mosque&sll=${at}` : `https://www.google.com/maps/search/mosque/@${at},15z`);
  };

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
      {focused && <StatusBar style="light" />}
      <View style={[s.sky, { paddingTop: insets.top + 8 }]}>
        <View style={[s.top, s.pad, row]}>
          <View style={[s.where, row]}>
            <Icon name="pin" color="#fff" size={20} />
            <Text style={[s.address, align]}>
              {place ? place.address ?? `${place.latitude.toFixed(5)}, ${place.longitude.toFixed(5)}` : loading ? t('locating') : '—'}
            </Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel={t('settings')} style={s.gear} onPress={() => router.push('/settings')}>
            <Icon name="settings" color="#fff" />
          </Pressable>
        </View>
        {place && place.source !== 'city' && (
          <Text style={[s.coords, s.pad, align]}>
            {place.address ? `${place.latitude.toFixed(5)}, ${place.longitude.toFixed(5)} · ` : ''}
            {place.source === 'cached' ? t(loading ? 'locating' : 'lastKnown') : place.accuracy != null ? t('accuracy', { m: Math.round(place.accuracy) }) : ''}
          </Text>
        )}
        <View style={{ width: scene, height: scene * (H / W), alignSelf: 'center' }}>
          <CityScene minute={minute} times={schedule ? schedule.today : null} active={focused} scale={k} />
          <HangingLantern chain={74 * k} side="left" active={animated} />
          <HangingLantern chain={104 * k} side="right" active={animated} />
          <View style={[s.next, { height: 116 * k }]}>
            {schedule ? (
              <>
                <Text style={[s.nextName, { fontSize: 24 * k, lineHeight: 32 * k }]}>{t(schedule.next.name)}</Text>
                <Text style={[s.nextTime, { fontSize: 50 * k, lineHeight: 54 * k }]}>{time(schedule.next.time)}</Text>
                <Text style={[s.nextIn, { fontSize: 16 * k, lineHeight: 24 * k }]}>{t('nextIn', { t: countdown })}</Text>
              </>
            ) : loading ? <ActivityIndicator color="#fff" size="large" /> : null}
          </View>
        </View>
        <Arcade />
      </View>

      <View style={s.body}>
        <NewsCard />
        {error && (
          <View style={[s.card, { backgroundColor: c.card, gap: 12, padding: 18 }]}>
            <Text style={[s.message, align, { color: c.ink }]}>{t(error === 'denied' ? 'locationDenied' : 'locationFailed')}</Text>
            {error === 'denied' && Platform.OS !== 'web'
              ? <Button label={t('openSettings')} onPress={() => Linking.openSettings()} />
              : <Button label={t('retry')} onPress={refresh} />}
            <Button kind="plain" label={t('chooseCity')} onPress={() => router.push('/settings')} />
          </View>
        )}
        {schedule && place && (
          <>
            <View style={[s.card, { backgroundColor: c.card }]}>
              {PRAYERS.map((p) => {
                const on = p === schedule.next.name;
                return <PrayerRow key={p} prayer={p} time={time(schedule.today[p])} next={on} open={open === p} onToggle={() => setOpen(open === p ? null : p)} />;
              })}
              {!open && <Text style={[s.hint, { color: c.soft }]}>{t('tapPrayer')}</Text>}
            </View>
            <Button label={t('shareSky')} onPress={() => router.push('/share')} />
            {calendar}
            <Button kind="plain" label={t('changeScenery')} onPress={() => router.push('/scenery')} />
            <Pressable accessibilityRole="button" onPress={() => router.push('/settings')} style={s.method}>
              <Text style={[s.methodText, align, { color: c.soft }]}>{t('method')} : {methodName(settings.mosque, method, t)}</Text>
            </Pressable>
            <Qibla place={place} focused={focused} />
            <Button kind="plain" label={t('mosques')} onPress={openMosques} />
            <Button kind="plain" label={t('bigScreen')} onPress={() => router.push('/screen')} />
          </>
        )}
        {!schedule && calendar}
        <Signature />
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  sky: { backgroundColor: NIGHT[0], overflow: 'hidden' },
  pad: { paddingHorizontal: 20 },
  top: { alignItems: 'center' },
  where: { flex: 1, alignItems: 'center', gap: 8 },
  address: { flex: 1, color: '#fff', fontSize: 16, fontWeight: '600' },
  gear: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  coords: { color: '#fff', opacity: 0.85, fontSize: 13, fontVariant: ['tabular-nums'] },
  next: { position: 'absolute', bottom: 4, left: 0, right: 0, alignItems: 'center', justifyContent: 'center' },
  nextName: { color: '#FFE9B8', fontFamily: DISPLAY },
  nextTime: { color: '#fff', fontWeight: '300', fontVariant: ['tabular-nums'], letterSpacing: -1 },
  nextIn: { color: '#fff', fontVariant: ['tabular-nums'] },
  body: { padding: 16, gap: 16, width: '100%', maxWidth: 640, alignSelf: 'center' },
  card: { borderRadius: 24, padding: 6 },
  hint: { fontSize: 14, textAlign: 'center', paddingVertical: 10 },
  method: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 20, marginVertical: -8 },
  methodText: { fontSize: 14, lineHeight: 20 },
  message: { fontSize: 16, lineHeight: 23 },
});
