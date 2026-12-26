import { router, useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getSchedule, methodForCountry, METHODS, PRAYERS } from '../../lib/prayer';
import { useSettings } from '../../lib/settings';
import { usePlace } from '../../lib/usePlace';
import { Icon } from '../../ui/Icon';
import { Button } from '../../ui/kit';
import { Qibla } from '../../ui/Qibla';
import { SKY, useColors } from '../../ui/theme';

const pad = (n: number) => String(n).padStart(2, '0');

export default function PrayerScreen() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const focused = useIsFocused();
  const { settings, t, rtl } = useSettings();
  const { place, error, loading, refresh } = usePlace(settings.city);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const method = settings.method === 'auto'
    ? methodForCountry(place?.country, place?.timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone) : settings.method;
  const schedule = place && getSchedule({
    latitude: place.latitude, longitude: place.longitude, timeZone: place.timeZone, hanafi: settings.hanafi, method,
  }, now);
  const time = (d: Date) => d.toLocaleTimeString(settings.lang, { hour: '2-digit', minute: '2-digit', hourCycle: settings.lang === 'ar' ? 'h23' : undefined, timeZone: place?.timeZone });
  const left = schedule ? Math.max(0, Math.floor((schedule.next.time.getTime() - now.getTime()) / 1000)) : 0;
  const countdown = `${Math.floor(left / 3600)}:${pad(Math.floor(left / 60) % 60)}:${pad(left % 60)}`;
  const row = { flexDirection: rtl ? 'row-reverse' : 'row' } as const;
  const align = { textAlign: rtl ? 'right' : 'left' } as const;

  const openMosques = () => {
    if (!place) return;
    const at = `${place.latitude},${place.longitude}`;
    Linking.openURL(Platform.OS === 'ios' ? `https://maps.apple.com/?q=mosque&sll=${at}` : `https://www.google.com/maps/search/mosque/@${at},15z`);
  };

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
      {focused && <StatusBar style="light" />}
      <View style={[s.sky, { backgroundColor: SKY[schedule?.current ?? 'isha'], paddingTop: insets.top + 8 }]}>
        <View style={[s.top, row]}>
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
          <Text style={[s.coords, align]}>
            {place.address ? `${place.latitude.toFixed(5)}, ${place.longitude.toFixed(5)} · ` : ''}
            {place.source === 'cached' ? t(loading ? 'locating' : 'lastKnown') : place.accuracy != null ? t('accuracy', { m: Math.round(place.accuracy) }) : ''}
          </Text>
        )}
        {schedule ? (
          <View style={s.next}>
            <Text style={s.nextName}>{t(schedule.next.name)}</Text>
            <Text style={s.nextTime}>{time(schedule.next.time)}</Text>
            <Text style={s.nextIn}>{t('nextIn', { t: countdown })}</Text>
          </View>
        ) : loading ? <ActivityIndicator color="#fff" size="large" style={{ marginVertical: 56 }} /> : <View style={{ height: 40 }} />}
      </View>

      <View style={s.body}>
        {error && (
          <View style={[s.card, { backgroundColor: c.card, gap: 12, paddingVertical: 16 }]}>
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
              {PRAYERS.map((p, i) => {
                const on = p === schedule.next.name;
                return (
                  <View key={p} accessible style={[s.prayer, row, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderColor: c.line }]}>
                    <Text style={[s.prayerName, { color: on ? c.accent : p === 'sunrise' ? c.soft : c.ink, fontWeight: on ? '700' : '400' }]}>{t(p)}</Text>
                    <Text style={[s.prayerTime, { color: on ? c.accent : p === 'sunrise' ? c.soft : c.ink, fontWeight: on ? '700' : '500' }]}>{time(schedule.today[p])}</Text>
                  </View>
                );
              })}
            </View>
            <Pressable accessibilityRole="button" onPress={() => router.push('/settings')} style={s.method}>
              <Text style={[s.methodText, align, { color: c.soft }]}>{t('method')} : {METHODS[method].label}</Text>
            </Pressable>
            <Qibla place={place} focused={focused} />
            <Button kind="plain" label={t('mosques')} onPress={openMosques} />
          </>
        )}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  sky: { paddingHorizontal: 20, paddingBottom: 28 },
  top: { alignItems: 'center' },
  where: { flex: 1, alignItems: 'center', gap: 8 },
  address: { flex: 1, color: '#fff', fontSize: 16, fontWeight: '600' },
  gear: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  coords: { color: '#fff', opacity: 0.85, fontSize: 13, fontVariant: ['tabular-nums'] },
  next: { alignItems: 'center', paddingTop: 28 },
  nextName: { color: '#fff', fontSize: 22, fontWeight: '600' },
  nextTime: { color: '#fff', fontSize: 68, fontWeight: '300', fontVariant: ['tabular-nums'], letterSpacing: -1 },
  nextIn: { color: '#fff', fontSize: 17, fontVariant: ['tabular-nums'] },
  body: { padding: 16, gap: 16, width: '100%', maxWidth: 640, alignSelf: 'center' },
  card: { borderRadius: 16, paddingHorizontal: 20, paddingVertical: 6 },
  method: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 20, marginVertical: -8 },
  methodText: { fontSize: 14, lineHeight: 20 },
  message: { fontSize: 16, lineHeight: 23 },
  prayer: { justifyContent: 'space-between', alignItems: 'center', minHeight: 50 },
  prayerName: { fontSize: 17 },
  prayerTime: { fontSize: 19, fontVariant: ['tabular-nums'] },
});
