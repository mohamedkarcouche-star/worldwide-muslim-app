import { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { shortest } from '../lib/heading';
import { angleDelta, distanceToKaabaKm, qiblaBearing } from '../lib/prayer';
import { useSettings } from '../lib/settings';
import { useHeading } from '../lib/useHeading';
import type { Place } from '../lib/usePlace';
import { Button } from './kit';
import { DISPLAY, GARNET, GOLD, useColors } from './theme';

const DIAL = { width: 232, height: 232, viewBox: '-116 -116 232 232' } as const;
const FRINGE = Array.from({ length: 9 }, (_, i) => `M${-20 + i * 5} -44v-5M${-20 + i * 5} 44v5`).join('');
/** Tapis de prière volant : sa niche pointe vers la qibla. */
function Rug({ glow }: { glow: boolean }) {
  return (
    <G>
      {glow && <Rect x={-31} y={-53} width={62} height={106} rx={12} fill={GOLD} opacity={0.35} />}
      <Path d={FRINGE} stroke={GOLD} strokeWidth={1.500} strokeLinecap="round" />
      <Rect x={-23} y={-44} width={46} height={88} rx={2} fill={GARNET} />
      <Rect x={-19.500} y={-40.500} width={39} height={81} fill="none" stroke={GOLD} strokeWidth={1.200} strokeDasharray="3 2" />
      <Path d="M-14 35V-10C-14 -22 -5 -23 0 -34C5 -23 14 -22 14 -10V35Z" fill="#3A1654" stroke={GOLD} strokeWidth={1.500} />
      <Path d="M0 -24V-12M-4 -12H4L6 -4L3 3H-3L-6 -4Z" fill={GOLD} stroke={GOLD} strokeWidth={1} strokeLinejoin="round" />
      <Path d="M0 12L6 20L0 28L-6 20Z" fill={GOLD} opacity={0.85} />
    </G>
  );
}

/** Cadran tourné par le téléphone lui-même, sans tout redessiner ; il prend toujours le chemin le plus court. */
function useSpin(degrees: number) {
  const angle = useRef(degrees);
  const spin = useRef(new Animated.Value(degrees)).current;
  useEffect(() => {
    angle.current += shortest(angle.current, degrees);
    const move = Animated.timing(spin, { toValue: angle.current, duration: 90, easing: Easing.linear, useNativeDriver: Platform.OS !== 'web' });
    move.start();
    return () => move.stop();
  }, [degrees, spin]);
  return spin.interpolate({ inputRange: [-360, 360], outputRange: ['-360deg', '360deg'] });
}

export function Qibla({ place, focused }: { place: Place; focused: boolean }) {
  const c = useColors();
  const { t, settings } = useSettings();
  const { heading, missing, request, denied, calibration, detail } = useHeading(focused, place.latitude, place.longitude);
  const bearing = qiblaBearing(place.latitude, place.longitude);
  const spin = useSpin(heading ? -heading.degrees : 0);
  const locked = useRef(false);
  const delta = heading ? Math.round(angleDelta(bearing, heading.degrees)) : null;
  // Une fois face à la qibla, un léger mouvement ne fait pas clignoter le message.
  const sure = heading !== null && heading.accuracy > 1;
  const facing = delta !== null && sure && Math.abs(delta) <= (locked.current ? 6 : 4);
  useEffect(() => { locked.current = facing; }, [facing]);
  const tint = facing ? c.accent : c.ink;
  const km = Math.round(distanceToKaabaKm(place.latitude, place.longitude)).toLocaleString(settings.lang);
  const busy = calibration?.progress ?? null;
  const main = busy !== null ? t('calibrating', { p: Math.round(busy * 100) }) : delta !== null && !sure && calibration ? t('untrusted') : delta === null ? t('fromNorth', { d: Math.round(bearing) })
    : facing ? t('qiblaFacing') : t(delta > 0 ? 'turnRight' : 'turnLeft', { d: Math.abs(delta) });

  return (
    <View style={[s.wrap, { backgroundColor: c.card }]}>
      <Text accessibilityRole="header" style={[s.title, { color: c.ink }]}>{t('qibla')}</Text>
      <View style={[s.dial, heading && !sure && { opacity: 0.35 }]} accessible accessibilityLabel={main}>
        <Svg {...DIAL} style={StyleSheet.absoluteFill}>
          {/* Repère fixe : l'avant du téléphone */}
          {heading && <Path d="M0 -98 L-7 -112 L7 -112 Z" fill={tint} />}
          <Circle r={92} stroke={facing ? c.accent : c.line} strokeWidth={facing ? 4 : 2} fill="none" />
        </Svg>
        <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ rotate: spin }] }]}>
          <Svg {...DIAL}>
          {Array.from({ length: 24 }, (_, i) => (
            <Line key={i} x1={0} y1={-86} x2={0} y2={i % 6 ? -81 : -75} stroke={c.soft} strokeWidth={i % 6 ? 1 : 2} transform={`rotate(${i * 15})`} />
          ))}
          <SvgText y={-56} fontSize={15} fontWeight="600" fill={c.soft} textAnchor="middle">N</SvgText>
          <G transform={`rotate(${bearing})`}>
            <Line x1={0} y1={-46} x2={0} y2={-62} stroke={tint} strokeWidth={2.500} strokeLinecap="round" strokeDasharray="1 6" />
            <Rug glow={facing} />
            <Rect x={-13} y={-90} width={26} height={26} rx={2} fill="#17121F" stroke={GOLD} strokeWidth={1.500} />
            <Line x1={-12} y1={-81} x2={12} y2={-81} stroke={GOLD} strokeWidth={3.500} />
          </G>
          </Svg>
        </Animated.View>
      </View>
      <Text accessibilityLiveRegion="polite" style={[s.main, { color: tint }]}>{main}</Text>
      <Text style={[s.sub, { color: c.soft }]}>{place.source === 'city' && place.city ? `${place.city} · ` : ''}{t('toMakkah', { k: km })}</Text>
      {request && <Button label={t('enableCompass')} onPress={request} />}
      {denied && <Text style={[s.sub, { color: c.danger }]}>{t('compassDenied')}</Text>}
      {missing && !request && <Text style={[s.sub, { color: c.soft }]}>{t('noCompass')}</Text>}
      {heading && !sure && !calibration && <Text style={[s.sub, { color: c.danger }]}>{t('calibrate')}</Text>}
      {calibration?.result && busy === null && <Text style={[s.sub, { color: calibration.result === 'done' ? c.accent : c.danger }]}>{t(calibration.result === 'done' ? 'calibrateDone' : 'calibrateFailed')}</Text>}
      {calibration && busy === null && <Button kind={sure ? 'plain' : 'primary'} label={t('calibrateStart')} onPress={calibration.start} />}
      {detail && <Text style={[s.detail, { color: c.soft }]}>{detail}</Text>}
    </View>
  );
}
const s = StyleSheet.create({
  wrap: { borderRadius: 24, padding: 20, alignItems: 'center', gap: 8 },
  title: { fontSize: 22, lineHeight: 32, fontFamily: DISPLAY },
  dial: { width: 232, height: 232 },
  main: { fontSize: 20, fontWeight: '600', textAlign: 'center' },
  detail: { fontSize: 12, textAlign: 'center' },
  sub: { fontSize: 15, textAlign: 'center' },
});
