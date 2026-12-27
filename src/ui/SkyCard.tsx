import type { Ref } from 'react';
import { StyleSheet, Text, View, type HostInstance } from 'react-native';
import { useSettings } from '../lib/settings';
import type { PrayerName } from '../lib/prayer';
import { CityScene } from './CityScene';
import { QrCode } from './QrCode';
import { H, W } from './sceneKit';
import { DISPLAY, GOLD, NIGHT } from './theme';

/** Carte au format story (9:16), pensée pour devenir une image. Textes d'une seule ligne : voir capture.web.ts. */
export function SkyCard({ ref, width, minute, times, prayer, time, date, city }: {
  ref: Ref<HostInstance>; width: number; minute: number; times: Record<PrayerName, Date>; prayer: string; time: string; date: string; city: string;
}) {
  const { t, rtl } = useSettings();
  const k = width / 360;
  const line = (size: number, height: number) => ({ fontSize: size * k, lineHeight: height * k });
  return (
    <View ref={ref} collapsable={false} style={{ width, height: 640 * k, backgroundColor: NIGHT[0], overflow: 'hidden' }}>
      <View style={{ width, height: width * (H / W), overflow: 'hidden' }}>
        <CityScene minute={minute} times={times} active={false} scale={width / W} still />
        <View style={[s.words, { height: 122 * k }]}>
          <Text numberOfLines={1} style={[s.gold, line(25, 32)]}>{city ? `${prayer} · ${city}` : prayer}</Text>
          <Text numberOfLines={1} style={[s.time, line(52, 58)]}>{time}</Text>
          <Text numberOfLines={1} style={[s.date, line(14, 20)]}>{date}</Text>
        </View>
      </View>
      <View style={{ height: 1.5 * k, backgroundColor: GOLD }} />
      <View style={[s.foot, { paddingHorizontal: 22 * k, gap: 14 * k, flexDirection: rtl ? 'row-reverse' : 'row' }]}>
        <View style={{ flex: 1 }}>
          <Text numberOfLines={1} style={[s.gold, line(20, 28), { textAlign: rtl ? 'right' : 'left' }]}>Worldwide Muslim App</Text>
          <Text numberOfLines={1} style={[s.date, line(13, 20), { textAlign: rtl ? 'right' : 'left' }]}>{t('tagline')}</Text>
        </View>
        <QrCode size={92 * k} />
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  words: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'stretch', justifyContent: 'center' },
  gold: { color: '#FFE9B8', fontFamily: DISPLAY, textAlign: 'center' },
  time: { color: '#fff', fontWeight: '300', textAlign: 'center', fontVariant: ['tabular-nums'] },
  date: { color: '#fff', textAlign: 'center' },
  foot: { flex: 1, alignItems: 'center' },
});
