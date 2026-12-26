import { useEffect, useRef, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, Ellipse, G, Line, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import type { PrayerName } from '../lib/prayer';
import { DISPLAY, GOLD, NIGHT, SKY, useColors } from './theme';

/** Dôme bulbeux posé sur `y`. */
const dome = (x: number, y: number, w: number, h: number) =>
  `M${x - w * 0.4} ${y}C${x - w * 0.72} ${y - h * 0.42} ${x - w * 0.12} ${y - h * 0.62} ${x} ${y - h}C${x + w * 0.12} ${y - h * 0.62} ${x + w * 0.72} ${y - h * 0.42} ${x + w * 0.4} ${y}Z`;
const minaret = (x: number, y: number, h: number) =>
  `M${x - 6} ${y}V${y - h}H${x + 6}V${y}ZM${x - 9} ${y - h * 0.72}h18v5h-18ZM${x - 9} ${y - h}h18v5h-18Z${dome(x, y - h, 14, 24)}`;
const box = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}Z`;

const FAR = [minaret(66, 160, 74), minaret(334, 160, 74), dome(130, 122, 54, 52), box(104, 120, 52, 50), dome(270, 122, 54, 52), box(244, 120, 52, 50),
  dome(200, 100, 78, 74), box(158, 98, 84, 70), dome(20, 136, 42, 38), box(-6, 134, 52, 40), dome(380, 136, 42, 38), box(354, 134, 52, 40)].join('');
const NEAR = [minaret(100, 180, 78), minaret(300, 180, 78), dome(48, 148, 46, 40), box(20, 146, 56, 40), dome(352, 148, 46, 40), box(324, 146, 56, 40),
  dome(158, 146, 34, 30), dome(242, 146, 34, 30), dome(200, 140, 56, 50), box(136, 144, 128, 40), box(-10, 164, 420, 40)].join('');
const door = (x: number, y: number, w: number, h: number) =>
  `M${x - w / 2} ${y}V${y - h * 0.55}Q${x - w / 2} ${y - h * 0.8} ${x} ${y - h}Q${x + w / 2} ${y - h * 0.8} ${x + w / 2} ${y - h * 0.55}V${y}Z`;
const LIGHTS = [door(200, 168, 15, 24), door(172, 166, 8, 14), door(228, 166, 8, 14), door(48, 166, 9, 15), door(352, 166, 9, 15), door(100, 126, 4, 9), door(300, 126, 4, 9)].join('');
const STARS = Array.from({ length: 46 }, (_, i) => ({ x: (i * 75.4877666) % 100, y: ((i * 56.9840291) % 100) * 0.62, r: 0.6 + ((i * 7) % 5) * 0.22, o: 0.35 + ((i * 3) % 6) * 0.1 }));

/** Ciel de la prière en cours, avec l'astre qui avance vers la prochaine et la ville des Mille et Une Nuits. */
export function NightCity({ period, progress }: { period: PrayerName; progress: number }) {
  const c = useColors();
  const [top, horizon] = SKY[period];
  const sun = period === 'sunrise' || period === 'dhuhr' || period === 'asr';
  const x = 30 + 340 * progress;
  const y = 76 - Math.sin(progress * Math.PI) * 34;
  return (
    <View style={[StyleSheet.absoluteFill, { pointerEvents: 'none' }]} aria-hidden>
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={top} /><Stop offset="0.6" stopColor={top} /><Stop offset="1" stopColor={horizon} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#sky)" />
        {!sun && STARS.map((st, i) => <Circle key={i} cx={`${st.x}%`} cy={`${st.y}%`} r={st.r} fill="#fff" opacity={st.o} />)}
      </Svg>
      <Svg width="100%" height={184} viewBox="0 0 400 184" preserveAspectRatio="xMidYMax meet" style={s.city}>
        <Defs>
          <RadialGradient id="halo" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="#FFF1C9" stopOpacity={0.75} /><Stop offset="1" stopColor="#FFF1C9" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        {[-400, 0, 400].map((dx) => (
          <G key={dx} transform={`translate(${dx} 0)`}>
            <Path d={FAR} fill={top} opacity={0.55} />
          </G>
        ))}
        <Circle cx={x} cy={y} r={40} fill="url(#halo)" />
        {sun ? <Circle cx={x} cy={y} r={14} fill="#FFE9A8" />
          : <Path d={`M${x + 5} ${y - 14}A15 15 0 1 0 ${x + 14} ${y + 6}A12 12 0 0 1 ${x + 5} ${y - 14}Z`} fill="#FFF1C9" />}
        {[-400, 0, 400].map((dx) => (
          <G key={dx} transform={`translate(${dx} 0)`}>
            <Path d={NEAR} fill={c.bg} />
            <Path d={LIGHTS} fill={GOLD} />
          </G>
        ))}
      </Svg>
    </View>
  );
}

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

/** Fil doré tendu en travers du ciel, auquel pendent les lanternes. */
export function Garland() {
  return (
    <View aria-hidden style={s.garland}>
      <Svg width="100%" height={24} viewBox="0 0 400 24" preserveAspectRatio="none">
        <Path d="M0 1Q200 36 400 1" fill="none" stroke={GOLD} strokeWidth={1.5} opacity={0.8} />
      </Svg>
    </View>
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
    <Animated.View aria-hidden style={[s.hanging, { [side]: '5%', transformOrigin: 'top', transform: [{ rotate }] }]}>
      <View style={{ width: 1.5, height: chain, backgroundColor: GOLD, opacity: 0.8 }} />
      <Lantern width={44} lit line={GOLD} />
    </Animated.View>
  );
}

/** Bandeau de titre bordé d'une arcade. */
export function ArcadeHeader({ title, children }: { title: string; children?: ReactNode }) {
  const c = useColors();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const n = Math.max(1, Math.round(width / 40));
  const w = width / n;
  const arches = Array.from({ length: n }, (_, i) => {
    const x = i * w;
    return `M${x + 2} 21V15C${x + 2} 7 ${x + w * 0.4} 7 ${x + w / 2} 1C${x + w * 0.6} 7 ${x + w - 2} 7 ${x + w - 2} 15V21Z`;
  }).join('');
  return (
    <View style={{ paddingTop: insets.top }}>
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} aria-hidden>
        <Defs><LinearGradient id="night" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor={NIGHT[0]} /><Stop offset="1" stopColor={NIGHT[1]} /></LinearGradient></Defs>
        <Rect width="100%" height="100%" fill="url(#night)" />
        {STARS.slice(0, 22).map((st, i) => <Circle key={i} cx={`${st.x}%`} cy={`${st.y}%`} r={st.r} fill="#fff" opacity={st.o} />)}
      </Svg>
      <View style={s.headRow}>
        <Text accessibilityRole="header" style={s.headTitle}>{title}</Text>
      </View>
      {children}
      <View style={{ height: 20 }}><Svg width={width} height={20} aria-hidden><Path d={arches} fill={c.bg} stroke={GOLD} strokeWidth={1} /></Svg></View>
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
  city: { position: 'absolute', bottom: 0, left: 0, right: 0 },
  garland: { position: 'absolute', top: 0, left: 0, right: 0, pointerEvents: 'none' },
  hanging: { position: 'absolute', top: 7, alignItems: 'center', pointerEvents: 'none' },
  headRow: { minHeight: 58, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  headTitle: { fontFamily: DISPLAY, fontSize: 27, lineHeight: 40, color: '#FFF3D6', textAlign: 'center' },
  gate: { width: 320, height: 200, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 18 },
});
