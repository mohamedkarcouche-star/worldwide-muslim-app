import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { angleDelta, distanceToKaabaKm, qiblaBearing } from '../lib/prayer';
import { useSettings } from '../lib/settings';
import { useHeading } from '../lib/useHeading';
import type { Place } from '../lib/usePlace';
import { Button } from './kit';
import { useColors } from './theme';

export function Qibla({ place, focused }: { place: Place; focused: boolean }) {
  const c = useColors();
  const { t, settings } = useSettings();
  const live = place.source !== 'city';
  const { heading, request, denied } = useHeading(live && focused, place.latitude, place.longitude);
  const bearing = qiblaBearing(place.latitude, place.longitude);
  const dial = heading ? -heading.degrees : 0;
  const delta = heading ? Math.round(angleDelta(bearing, heading.degrees)) : null;
  const facing = delta !== null && Math.abs(delta) <= 4;
  const tint = facing ? c.accent : c.ink;
  const km = Math.round(distanceToKaabaKm(place.latitude, place.longitude)).toLocaleString(settings.lang);
  const main = delta === null ? t('fromNorth', { d: Math.round(bearing) })
    : facing ? t('qiblaFacing') : t(delta > 0 ? 'turnRight' : 'turnLeft', { d: Math.abs(delta) });

  return (
    <View style={[s.wrap, { backgroundColor: c.card }]}>
      <Text accessibilityRole="header" style={[s.title, { color: c.ink }]}>{t('qibla')}</Text>
      <Svg width={232} height={232} viewBox="-116 -116 232 232" accessibilityLabel={main}>
        {/* Repère fixe : l'avant du téléphone */}
        {heading && <Path d="M0 -98 L-7 -112 L7 -112 Z" fill={tint} />}
        <Circle r={92} stroke={facing ? c.accent : c.line} strokeWidth={facing ? 4 : 2} fill="none" />
        <G transform={`rotate(${dial})`}>
          {Array.from({ length: 24 }, (_, i) => (
            <Line key={i} x1={0} y1={-86} x2={0} y2={i % 6 ? -81 : -75} stroke={c.soft} strokeWidth={i % 6 ? 1 : 2} transform={`rotate(${i * 15})`} />
          ))}
          <SvgText y={-56} fontSize={15} fontWeight="600" fill={c.soft} textAnchor="middle">N</SvgText>
          <G transform={`rotate(${bearing})`}>
            <Line x1={0} y1={30} x2={0} y2={-58} stroke={tint} strokeWidth={4} strokeLinecap="round" />
            <Circle r={5} fill={tint} />
            <Rect x={-13} y={-86} width={26} height={26} rx={2} fill={c.ink} stroke={c.card} strokeWidth={2} />
            <Line x1={-12} y1={-77} x2={12} y2={-77} stroke="#D9A441" strokeWidth={3.5} />
          </G>
        </G>
      </Svg>
      <Text accessibilityLiveRegion="polite" style={[s.main, { color: tint }]}>{main}</Text>
      <Text style={[s.sub, { color: c.soft }]}>{t('toMakkah', { k: km })}</Text>
      {live && request && <Button label={t('enableCompass')} onPress={request} />}
      {live && denied && <Text style={[s.sub, { color: c.danger }]}>{t('compassDenied')}</Text>}
      {live && !heading && !request && <Text style={[s.sub, { color: c.soft }]}>{t('noCompass')}</Text>}
      {heading && heading.accuracy <= 1 && <Text style={[s.sub, { color: c.danger }]}>{t('calibrate')}</Text>}
    </View>
  );
}
const s = StyleSheet.create({
  wrap: { borderRadius: 16, padding: 20, alignItems: 'center', gap: 8 },
  title: { fontSize: 18, fontWeight: '600' },
  main: { fontSize: 20, fontWeight: '600', textAlign: 'center' },
  sub: { fontSize: 15, textAlign: 'center' },
});
