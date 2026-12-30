import { useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, Ellipse, G, Line, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { DISPLAY, GOLD, NIGHT, useColors } from './theme';

/** Dôme bulbeux posé sur `y`. */
const dome = (x: number, y: number, w: number, h: number) =>
  `M${x - w * 0.4} ${y}C${x - w * 0.72} ${y - h * 0.42} ${x - w * 0.12} ${y - h * 0.62} ${x} ${y - h}C${x + w * 0.12} ${y - h * 0.62} ${x + w * 0.72} ${y - h * 0.42} ${x + w * 0.4} ${y}Z`;
const STARS = Array.from({ length: 46 }, (_, i) => ({ x: (i * 75.4877666) % 100, y: ((i * 56.9840291) % 100) * 0.62, r: 0.6 + ((i * 7) % 5) * 0.22, o: 0.35 + ((i * 3) % 6) * 0.1 }));

/** Lanterne ajourée. `lit` : allumée. */
export function Lantern({ width, lit, line }: { width: number; lit: boolean; line: string }) {
  return (
    <Svg width={width} height={width * 1.5} viewBox="0 0 40 60">
      {lit && (
        <>
          <Defs>
            <RadialGradient id="flame" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor="#FFD98A" stopOpacity={0.9} /><Stop offset="1" stopColor={GOLD} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx={20} cy={33} r={20} fill="url(#flame)" />
        </>
      )}
      <Circle cx={20} cy={4} r={3} fill="none" stroke={line} strokeWidth={1.8} />
      <Path d={dome(20, 20, 20, 13)} fill={line} />
      <Path d="M10 21H30L34 35L28 48H12L6 35Z" fill={lit ? '#FFCF6B' : 'none'} fillOpacity={0.9} stroke={line} strokeWidth={2} strokeLinejoin="round" />
      <Path d="M20 21V48M10 21L20 35L30 21M12 48L20 35L28 48M6 35H34" stroke={line} strokeWidth={1.1} fill="none" />
      <Path d="M13 49H27L24 54H16Z" fill={line} />
    </Svg>
  );
}

/** Lanterne suspendue : quelques balancements à l'arrivée, puis repos. */
export function HangingLantern({ chain, side, active }: { chain: number; side: 'left' | 'right'; active: boolean }) {
  const swing = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!active) return;
    let run: Animated.CompositeAnimation | undefined;
    let gone = false;
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (reduce || gone) return;
      run = Animated.sequence([1, -0.75, 0.5, -0.3, 0.15, 0].map((toValue) => Animated.timing(swing, {
        toValue, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: Platform.OS !== 'web',
      })));
      run.start();
    });
    return () => { gone = true; run?.stop(); swing.setValue(0); };
  }, [active, swing]);
  const rotate = swing.interpolate({ inputRange: [-1, 1], outputRange: side === 'left' ? ['-7deg', '7deg'] : ['7deg', '-7deg'] });
  return (
    <Animated.View aria-hidden style={[s.hanging, { [side]: '10%', transformOrigin: 'top', transform: [{ rotate }] }]}>
      <View style={{ width: 1.5, height: chain, backgroundColor: GOLD, opacity: 0.8 }} />
      <Lantern width={44} lit line={GOLD} />
    </Animated.View>
  );
}

/** Rangée d'arcs qui ferme un bandeau sombre. */
export function Arcade() {
  const c = useColors();
  const { width } = useWindowDimensions();
  const n = Math.max(1, Math.round(width / 40));
  const w = width / n;
  const arches = Array.from({ length: n }, (_, i) => {
    const x = i * w;
    return `M${x + 2} 21V15C${x + 2} 7 ${x + w * 0.4} 7 ${x + w / 2} 1C${x + w * 0.6} 7 ${x + w - 2} 7 ${x + w - 2} 15V21Z`;
  }).join('');
  return <View style={{ height: 20 }}><Svg width={width} height={20} aria-hidden><Path d={arches} fill={c.bg} stroke={GOLD} strokeWidth={1} /></Svg></View>;
}

/** Bandeau de titre bordé d'une arcade. */
export function ArcadeHeader({ title, children }: { title: string; children?: ReactNode }) {
  const insets = useSafeAreaInsets();
  const focused = useIsFocused();
  return (
    <View style={{ paddingTop: insets.top }}>
      {focused && <StatusBar style="light" />}
      {/* Dans un cadre à part : sur téléphone, « 100 % » ne compte pas la marge du haut. */}
      <View style={StyleSheet.absoluteFill}>
        <Svg width="100%" height="100%" aria-hidden>
          <Defs><LinearGradient id="night" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor={NIGHT[0]} /><Stop offset="1" stopColor={NIGHT[1]} /></LinearGradient></Defs>
          <Rect width="100%" height="100%" fill="url(#night)" />
          {STARS.slice(0, 22).map((st, i) => <Circle key={i} cx={`${st.x}%`} cy={`${st.y}%`} r={st.r} fill="#fff" opacity={st.o} />)}
        </Svg>
      </View>
      <View style={s.headRow}>
        <Text accessibilityRole="header" style={s.headTitle}>{title}</Text>
      </View>
      {children}
      <Arcade />
    </View>
  );
}

/** Étoile à huit branches portant un numéro. */
export function StarNumber({ n, size = 42 }: { n: number | string; size?: number }) {
  const c = useColors();
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} viewBox="-21 -21 42 42" style={StyleSheet.absoluteFill} aria-hidden>
        <G fill={c.glow} stroke={c.accent} strokeWidth={1.2}>
          <Rect x={-13.500} y={-13.500} width={27} height={27} /><Rect x={-13.500} y={-13.500} width={27} height={27} transform="rotate(45)" />
        </G>
        <Rect x={-12.900} y={-12.900} width={25.800} height={25.800} fill={c.glow} />
        <Circle r={13} fill={c.glow} />
      </Svg>
      <Text style={{ fontSize: 14, fontWeight: '700', color: c.accent, fontVariant: ['tabular-nums'] }}>{n}</Text>
    </View>
  );
}

/** Porte de la caverne : encadre le nom de la sourate. */
export function Gate({ children }: { children: ReactNode }) {
  const c = useColors();
  const arch = 'M14 196V92C14 48 116 52 160 8C204 52 306 48 306 92V196Z';
  return (
    <View style={s.gate}>
      <Svg width={320} height={200} viewBox="0 0 320 200" style={StyleSheet.absoluteFill} aria-hidden>
        <Defs>
          <RadialGradient id="treasure" cx="50%" cy="100%" r="90%"><Stop offset="0" stopColor={GOLD} stopOpacity={0.4} /><Stop offset="1" stopColor={GOLD} stopOpacity={0} /></RadialGradient>
        </Defs>
        <Path d={arch} fill={c.card} /><Path d={arch} fill="url(#treasure)" stroke={c.accent} strokeWidth={2} />
        <Path d="M24 196V95C24 60 120 62 160 23C200 62 296 60 296 95V196" fill="none" stroke={c.accent} strokeWidth={0.8} strokeDasharray="1 5" strokeLinecap="round" />
        <Line x1={4} y1={197} x2={316} y2={197} stroke={c.accent} strokeWidth={3} strokeLinecap="round" />
        <Ellipse cx={160} cy={5} rx={3} ry={4} fill={c.accent} />
      </Svg>
      {children}
    </View>
  );
}

const s = StyleSheet.create({
  hanging: { position: 'absolute', top: 0, alignItems: 'center', pointerEvents: 'none' },
  headRow: { minHeight: 58, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  headTitle: { fontFamily: DISPLAY, fontSize: 27, lineHeight: 40, color: '#FFF3D6', textAlign: 'center' },
  gate: { width: 320, height: 200, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 18 },
});
