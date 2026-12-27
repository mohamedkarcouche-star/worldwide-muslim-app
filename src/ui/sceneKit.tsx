import { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import type { PrayerName } from '../lib/prayer';
import { roughTimes, sceneAt, type Scene } from '../lib/sky';
import { GOLD, NIGHT } from './theme';

// Ce que tous les décors partagent : ciel, astre, cadre du palais, oiseaux, animations.

/** Dimensions du dessin. */
export const W = 400;
export const H = 550;
export const SHORE = 342;

// ---------- Tracés, calculés une seule fois ----------
export const dome = (x: number, y: number, w: number, h: number) => `M${x - w / 2} ${y}Q${x - w / 2} ${y - h * 0.8} ${x} ${y - h}Q${x + w / 2} ${y - h * 0.8} ${x + w / 2} ${y}Z`;
export const range = (n: number) => Array.from({ length: n }, (_, i) => i);
export const box = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}Z`;
/** Arc outrepassé, typique du Maghreb. */
export const arch = (x: number, y: number, w: number, h: number) => {
  const r = w / 2;
  return `M${x - r * 0.8} ${y}V${y - h + r * 1.5}C${x - r * 1.35} ${y - h + r * 0.9} ${x - r * 0.8} ${y - h + r * 0.1} ${x} ${y - h}C${x + r * 0.8} ${y - h + r * 0.1} ${x + r * 1.35} ${y - h + r * 0.9} ${x + r * 0.8} ${y - h + r * 1.5}V${y}Z`;
};
export const crescent = (x: number, y: number, r: number) => `M${x - r * 0.75} ${y - r * 0.66}A${r} ${r} 0 1 0 ${x + r * 0.75} ${y - r * 0.66}A${r * 0.82} ${r * 0.82} 0 1 1 ${x - r * 0.75} ${y - r * 0.66}Z`;
export const star8 = (x: number, y: number, r: number) => `${range(16).map((i) => {
  const a = (i * Math.PI) / 8;
  const d = i % 2 ? r * 0.74 : r;
  return `${i ? 'L' : 'M'}${(x + d * Math.cos(a)).toFixed(1)} ${(y + d * Math.sin(a)).toFixed(1)}`;
}).join('')}Z`;

export const poly = (...pts: number[][]) => `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;
export const spark = ([x, y, size]: number[]) => { const q = size * 1.7; return `M${x} ${y - q}Q${x} ${y} ${x + q} ${y}Q${x} ${y} ${x} ${y + q}Q${x} ${y} ${x - q} ${y}Q${x} ${y} ${x} ${y - q}Z`; };
export const palm = (x: number, y: number, h: number, z = 1) => {
  const t = y - h;
  const leaves = [[-15, 3], [-12, -6], [-5, -11], [5, -11], [12, -6], [15, 3], [-9, 9], [9, 9]]
    .map((leaf) => leaf.map((v) => v * z)).map(([dx, dy]) => `M${x} ${t}Q${x + dx * 0.55} ${t + dy - 6 * z} ${x + dx} ${t + dy}Q${x + dx * 0.5} ${t + dy - 1.500} ${x} ${t + 2}Z`).join('');
  const trunk = 1.6 * z;
  return `M${x - trunk} ${y}Q${x + 1} ${y - h / 2} ${x - trunk / 2} ${t}H${x + trunk / 2}Q${x + 1 + trunk} ${y - h / 2} ${x + trunk} ${y}Z${leaves}`;
};
const STARS = range(70).map((i) => ({ x: (i * 75.4877666) % 100, y: (i * 56.9840291) % 100, r: 0.5 + ((i * 7) % 5) * 0.24, o: 0.4 + ((i * 3) % 6) * 0.1 }));

// Arc polylobé du palais, au premier plan.
const LOBES = 17;
const rim = (i: number, grow = 0) => {
  const a = (i / LOBES) * Math.PI;
  return `${(200 - (187 + grow) * Math.cos(a)).toFixed(1)} ${(170 - (150 + grow) * Math.sin(a) ** 0.88).toFixed(1)}`;
};
const scallops = (grow: number) => `M${13 - grow} ${H + 4}V170L${rim(0, grow)}${range(LOBES).map((i) => `A21 21 0 0 1 ${rim(i + 1, grow)}`).join('')}V${H + 4}`;
const OPENING = scallops(0);
const FRAME = `M-2 -2H402V${H + 4}H387V170L${rim(LOBES)}${range(LOBES).map((i) => `A21 21 0 0 0 ${rim(LOBES - 1 - i)}`).join('')}V${H + 4}H-2Z`;
const JEWELS = [star8(24, 26, 15), star8(376, 26, 15), star8(62, 15, 7), star8(338, 15, 7), star8(14, 66, 7), star8(386, 66, 7)].join('');
const VINES = 'M24 46C24 60 10 58 12 78M44 26C54 26 52 16 72 12C90 8 100 12 112 6M376 46C376 60 390 58 388 78M356 26C346 26 348 16 328 12C310 8 300 12 288 6';

const BIRDS = 'M196 178q5 -6 9 0q5 -6 9 0M222 164q4 -5 7 0q4 -5 7 0M232 190q3 -4 6 0q3 -4 6 0';

// ---------- Astre ----------
export const orbit = (p: number) => ({ x: 200 - 158 * Math.cos(p * Math.PI), y: 246 - 172 * Math.sin(p * Math.PI) });

/** À l'ouverture, l'astre parcourt le ciel jusqu'à sa position réelle. */
function useRise(target: number, still?: boolean) {
  const [p, setP] = useState(target);
  const [risen, setRisen] = useState(false);
  const goal = useRef(target);
  goal.current = target; // la position GPS peut arriver en cours de route
  useEffect(() => {
    if (still) return;
    let frame = 0;
    let gone = false;
    AccessibilityInfo.isReduceMotionEnabled().catch(() => true).then((reduce) => {
      if (gone) return;
      if (reduce) return setRisen(true);
      const start = Date.now();
      const step = () => {
        const k = Math.min(1, (Date.now() - start) / 2200);
        setP(goal.current * (1 - (1 - k) ** 3));
        if (k < 1) frame = requestAnimationFrame(step);
        else setRisen(true);
      };
      step();
    });
    return () => { gone = true; cancelAnimationFrame(frame); };
  }, []);
  return risen || still ? target : p;
}

export function Orb({ body, progress, horizon, still }: { still?: boolean; body: 'sun' | 'moon'; progress: number; horizon: string }) {
  const p = useRise(progress, still);
  const { x, y } = orbit(p);
  const low = 1 - Math.sin(p * Math.PI);
  const r = 17 + low * 7;
  return (
    <Svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} style={StyleSheet.absoluteFill}>
      <Defs>
        <RadialGradient id="aura" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={body === 'sun' ? '#FFF6D0' : '#E6E2FF'} stopOpacity={body === 'sun' ? 0.95 : 0.5} />
          <Stop offset="0.35" stopColor={body === 'sun' ? horizon : '#C9C2FF'} stopOpacity={body === 'sun' ? 0.45 : 0.18} />
          <Stop offset="1" stopColor={horizon} stopOpacity={0} />
        </RadialGradient>
        <LinearGradient id="disc" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FFF8D2" /><Stop offset="1" stopColor={low > 0.6 ? '#FF9F43' : '#FFD766'} />
        </LinearGradient>
      </Defs>
      <Circle cx={x} cy={y} r={body === 'sun' ? 105 : 62} fill="url(#aura)" />
      {body === 'sun' ? (
        <>
          <Path d={range(16).map((i) => {
            const a = (i * Math.PI) / 8;
            const [a1, a2, l] = [a - 0.07, a + 0.07, r + (i % 2 ? 9 : 15)];
            return `M${x + (r + 4) * Math.cos(a1)} ${y + (r + 4) * Math.sin(a1)}L${x + l * Math.cos(a)} ${y + l * Math.sin(a)}L${x + (r + 4) * Math.cos(a2)} ${y + (r + 4) * Math.sin(a2)}Z`;
          }).join('')} fill="#FFE9A0" opacity={0.9} />
          <Circle cx={x} cy={y} r={r} fill="url(#disc)" />
        </>
      ) : (
        <G transform={`translate(${x} ${y}) rotate(-28)`}><Path d={crescent(0, 0, 17)} fill="#FFF3CF" transform="rotate(75)" /></G>
      )}
    </Svg>
  );
}

/** Horloge qui tourne en boucle de 0 à 1 ; figée sur `still` si les animations sont réduites. */
export function useLoop(duration: number, active: boolean, still: number) {
  const clock = useRef(new Animated.Value(active ? 0 : still)).current;
  useEffect(() => {
    if (!active) return;
    let run: Animated.CompositeAnimation | undefined;
    let gone = false;
    AccessibilityInfo.isReduceMotionEnabled().catch(() => true).then((reduce) => {
      if (gone) return;
      if (reduce) return clock.setValue(still);
      run = Animated.loop(Animated.timing(clock, { toValue: 1, duration, easing: Easing.linear, useNativeDriver: Platform.OS !== 'web' }));
      run.start();
    });
    return () => { gone = true; run?.stop(); };
  }, [active, clock, duration, still]);
  return clock;
}

/** Va-et-vient régulier, comme une respiration, à partir d'une horloge en boucle. */
export const STEPS = range(17).map((i) => i / 16);
export const sway = (clock: Animated.Value, amount: number, phase = 0) =>
  clock.interpolate({ inputRange: STEPS, outputRange: STEPS.map((v) => amount * Math.sin(2 * Math.PI * (v + phase))) });
export const tilt = (clock: Animated.Value, degrees: number, phase = 0) =>
  clock.interpolate({ inputRange: STEPS, outputRange: STEPS.map((v) => `${(degrees * Math.sin(2 * Math.PI * (v + phase))).toFixed(3)}deg`) });
export const CANVAS = { width: '100%', height: '100%', viewBox: `0 0 ${W} ${H}` } as const;

export const LAYER = { ...CANVAS, style: StyleSheet.absoluteFill } as const;

export function Birds({ scale, active, color }: { scale: number; active: boolean; color: string }) {
  const flight = useLoop(52000, active, 0);
  const wings = useLoop(1500, active, 0);
  const x = flight.interpolate({ inputRange: [0, 0.5, 0.5001, 1], outputRange: [0, 250 * scale, -230 * scale, 0] });
  const flap = wings.interpolate({ inputRange: STEPS, outputRange: STEPS.map((v) => 0.8 + 0.3 * Math.cos(2 * Math.PI * v)) });
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateX: x }, { translateY: sway(flight, 7 * scale) }] }]}>
      <Animated.View style={[StyleSheet.absoluteFill, { transformOrigin: '50% 24%', transform: [{ scaleY: flap }] }]}>
        <Svg {...CANVAS}><Path transform="translate(-34 -46)" d={BIRDS} fill="none" stroke={color} strokeWidth={1.600} strokeLinecap="round" /></Svg>
      </Animated.View>
    </Animated.View>
  );
}

/** Le ciel du moment : dégradé, étoiles, soleil ou lune. */
export function Sky({ scene, still }: { scene: Scene; still?: boolean }) {
  const { colors: k, stars } = scene;
  return (
    <>
      <Svg {...LAYER}>
        <Defs>
          <LinearGradient id="heaven" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={k.zenith} /><Stop offset="0.55" stopColor={k.middle} /><Stop offset="1" stopColor={k.horizon} />
          </LinearGradient>
        </Defs>
        <Rect width={W} height={SHORE} fill="url(#heaven)" />
        {stars > 0.02 && STARS.map((s, i) => <Circle key={i} cx={s.x * 4} cy={s.y * 2.6} r={s.r} fill="#fff" opacity={s.o * stars} />)}
      </Svg>
      <Orb still={still} body={scene.body} progress={scene.progress} horizon={k.horizon} />
    </>
  );
}

/** Arc polylobé du palais, au premier plan. */
export function PalaceArch() {
  return (
    <Svg {...LAYER}>
      <Defs><LinearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={NIGHT[0]} /><Stop offset="1" stopColor="#2C1A52" /></LinearGradient></Defs>
      <Path d={FRAME} fill="url(#wall)" />
      <Path d={OPENING} fill="none" stroke={GOLD} strokeWidth={2.200} />
      <Path d={scallops(6)} fill="none" stroke={GOLD} strokeWidth={0.8} opacity={0.7} />
      <Path d={VINES} fill="none" stroke={GOLD} strokeWidth={1} opacity={0.7} />
      <Path d={JEWELS} fill={NIGHT[1]} stroke={GOLD} strokeWidth={1.200} />
      {[[24, 26], [376, 26]].map(([cx, cy]) => <Ellipse key={cx} cx={cx} cy={cy} rx={4} ry={4} fill={GOLD} />)}
    </Svg>
  );
}

export interface SceneProps {
  minute: number;
  times: Record<PrayerName, Date> | null;
  active: boolean;
  scale: number;
  /** Image fixe, sans animation d'arrivée. */
  still?: boolean;
}
export function useScene(minute: number, times: SceneProps['times']) {
  return useMemo(() => {
    const now = new Date(minute * 60_000);
    return sceneAt(now, times ?? roughTimes(now));
  }, [minute, times?.fajr.getTime()]);
}
export const FILL = [StyleSheet.absoluteFill, { pointerEvents: 'none' as const, overflow: 'hidden' as const }];
export const sameScene = (a: SceneProps, b: SceneProps) =>
  a.minute === b.minute && a.active === b.active && a.scale === b.scale && a.times?.fajr.getTime() === b.times?.fajr.getTime();
