import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import type { PrayerName } from '../lib/prayer';
import { roughTimes, sceneAt, type Scene } from '../lib/sky';
import { GOLD, NIGHT } from './theme';

/** Dimensions du dessin. */
export const W = 400;
export const H = 490;
const SHORE = 342;

// ---------- Tracés, calculés une seule fois ----------
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const box = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}Z`;
/** Arc outrepassé, typique du Maghreb. */
const arch = (x: number, y: number, w: number, h: number) => {
  const r = w / 2;
  return `M${x - r * 0.8} ${y}V${y - h + r * 1.5}C${x - r * 1.35} ${y - h + r * 0.9} ${x - r * 0.8} ${y - h + r * 0.1} ${x} ${y - h}C${x + r * 0.8} ${y - h + r * 0.1} ${x + r * 1.35} ${y - h + r * 0.9} ${x + r * 0.8} ${y - h + r * 1.5}V${y}Z`;
};
const crescent = (x: number, y: number, r: number) => `M${x - r * 0.75} ${y - r * 0.66}A${r} ${r} 0 1 0 ${x + r * 0.75} ${y - r * 0.66}A${r * 0.82} ${r * 0.82} 0 1 1 ${x - r * 0.75} ${y - r * 0.66}Z`;
const star8 = (x: number, y: number, r: number) => `${range(16).map((i) => {
  const a = (i * Math.PI) / 8;
  const d = i % 2 ? r * 0.74 : r;
  return `${i ? 'L' : 'M'}${(x + d * Math.cos(a)).toFixed(1)} ${(y + d * Math.sin(a)).toFixed(1)}`;
}).join('')}Z`;

// Minaret : fût carré très élancé, cinq registres d'entrelacs séparés par des galeries vitrées.
const MX = 272;
const MW = 28;
const REGISTERS = range(5).map((i) => 124 + i * 38.6);
const SHAFT = box(MX, 122, MW, 196);
const LATTICE = REGISTERS.map((y) => range(4).map((r) => range(3).map((k) => {
  const [cx, cy] = [MX + 6 + k * 8, y + 6 + r * 7.6];
  return `M${cx} ${cy - 3.8}L${cx + 4} ${cy}L${cx} ${cy + 3.8}L${cx - 4} ${cy}Z`;
}).join('')).join('')).join('');
const GALLERIES = REGISTERS.map((y) => box(MX, y + 34.6, MW, 3)).join('');
const SLITS = REGISTERS.map((y) => arch(MX + MW / 2, y + 32, 6, 13)).join('');

// Salle de prière : grand volume blanc, colonnes fines, tambour carré et coupole.
const BAYS = range(12).map((i) => 74 + i * 11.4);
const COLUMNS = BAYS.concat(74 + 12 * 11.4).map((x) => `M${x - 6.4} 330V300L${x - 9.5} 293H${x - 1.9}L${x - 5} 300V330Z`).join('');
const DOORS = BAYS.map((x) => arch(x, 330, 7.6, 27)).join('');
const FRIEZE = range(23).map((i) => { const x = 71 + i * 6; return `M${x} 285.5L${x + 2.6} 288.500L${x} 291.500L${x - 2.600} 288.500Z`; }).join('');
const DRUM = range(6).map((i) => star8(106 + i * 12, 272, 4.8)).join('');
const DOME = 'M107 256C105 235 120 222 136 215C152 222 167 235 165 256Z';
const DOME_NET = ['M136 215C126 228 120 242 120 256', 'M136 215C146 228 152 242 152 256', 'M136 215V256', 'M109 243C124 239 148 239 163 243', 'M117 230C128 227 144 227 155 230',
  'M108 250L120 236L136 249L152 236L164 250', 'M120 236L136 221L152 236'].join('');
const COURT = range(5).map((i) => arch(217 + i * 11.5, 330, 8, 17)).join('');

// Alger la Blanche : maisons cubiques de la casbah, étagées sur les collines.
const hill = (x: number) => 292 - 52 * Math.exp(-(((x - 30) / 70) ** 2)) - 44 * Math.exp(-(((x - 372) / 60) ** 2)) - 14 * Math.exp(-(((x - 215) / 60) ** 2));
const HILL = `M-10 ${SHORE}V${hill(-10)}${range(43).map((i) => `L${i * 10 - 10} ${(hill(i * 10 - 10)).toFixed(1)}`).join('')}V${SHORE}Z`;
const HOUSES = range(120).map((i) => {
  const x = (i * 61.803) % 400;
  const w = 9 + ((i * 7) % 6);
  const top = hill(x + w / 2);
  const y = top - 5 + ((i * 37) % 100) / 100 * (SHORE - 16 - top);
  return { x: x - 2, y, w, h: 9 + ((i * 5) % 7) };
}).sort((a, b) => a.y - b.y);
const CASBAH = HOUSES.map((h) => box(h.x, h.y, h.w, h.h)).join('');
const CASBAH_SHADE = HOUSES.map((h) => box(h.x + h.w * 0.66, h.y, h.w * 0.34, h.h)).join('');
const CASBAH_LIGHTS = HOUSES.map((h) => box(h.x + 2.2, h.y + 3.4, 1.8, 2.8)).join('');

const palm = (x: number, y: number, h: number) => {
  const t = y - h;
  const leaves = [[-15, 3], [-12, -6], [-5, -11], [5, -11], [12, -6], [15, 3], [-9, 9], [9, 9]]
    .map(([dx, dy]) => `M${x} ${t}Q${x + dx * 0.55} ${t + dy - 6} ${x + dx} ${t + dy}Q${x + dx * 0.5} ${t + dy - 1.500} ${x} ${t + 2}Z`).join('');
  return `M${x - 1.600} ${y}Q${x + 1} ${y - h / 2} ${x - 0.800} ${t}H${x + 0.800}Q${x + 3} ${y - h / 2} ${x + 1.600} ${y}Z${leaves}`;
};
const PALMS = [palm(34, 344, 44), palm(52, 344, 30), palm(330, 344, 34), palm(352, 344, 50), palm(371, 344, 32), palm(238, 340, 22)].join('');
const boat = (x: number, y: number, k: number) =>
  `M${x - 15 * k} ${y}H${x + 16 * k}Q${x + 11 * k} ${y + 6 * k} ${x + 5 * k} ${y + 6 * k}H${x - 8 * k}Q${x - 13 * k} ${y + 5 * k} ${x - 15 * k} ${y}Z`;
const sail = (x: number, y: number, k: number) => `M${x + 12 * k} ${y - 2 * k}L${x - 10 * k} ${y - 2 * k}Q${x + 4 * k} ${y - 14 * k} ${x + 9 * k} ${y - 34 * k}Q${x + 15 * k} ${y - 16 * k} ${x + 12 * k} ${y - 2 * k}Z`;
const RIPPLES = range(34).map((i) => { const x = (i * 97.3) % 400; const y = 352 + ((i * 53.7) % 118); const l = 7 + (y - 350) / 7; return `M${x.toFixed(0)} ${y.toFixed(0)}h${l.toFixed(0)}`; }).join('');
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

// ---------- Astre ----------
const orbit = (p: number) => ({ x: 200 - 158 * Math.cos(p * Math.PI), y: 246 - 172 * Math.sin(p * Math.PI) });

/** À l'ouverture, l'astre parcourt le ciel jusqu'à sa position réelle. */
function useRise(target: number) {
  const [p, setP] = useState(target);
  const [risen, setRisen] = useState(false);
  const goal = useRef(target);
  goal.current = target; // la position GPS peut arriver en cours de route
  useEffect(() => {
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
  return risen ? target : p;
}

function Orb({ body, progress, horizon }: { body: 'sun' | 'moon'; progress: number; horizon: string }) {
  const p = useRise(progress);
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

// ---------- Mosquée ----------
function Mosque({ scene, id }: { scene: Scene; id: string }) {
  const { lit, shade } = scene.colors;
  const fromLeft = scene.progress < 0.5;
  const night = scene.lights;
  const ink = shade;
  const face = `url(#${id}face)`;
  return (
    <G>
      <Defs>
        <LinearGradient id={`${id}face`} x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor={fromLeft ? lit : shade} /><Stop offset={fromLeft ? '0.55' : '0.45'} stopColor={lit} /><Stop offset="1" stopColor={fromLeft ? shade : lit} />
        </LinearGradient>
        <LinearGradient id={`${id}up`} x1="0" y1="1" x2="0" y2="0">
          <Stop offset="0" stopColor="#FFC766" stopOpacity={0.6} /><Stop offset="1" stopColor="#FFC766" stopOpacity={0.05} />
        </LinearGradient>
      </Defs>
      {/* Cour et portiques */}
      <Path d={box(204, 308, 64, 24)} fill={face} /><Path d={box(204, 305, 64, 3)} fill={shade} />
      <Path d={COURT} fill={night > 0.15 ? GOLD : ink} fillOpacity={night > 0.15 ? 0.45 + night * 0.5 : 0.75} />
      {/* Salle de prière */}
      <Path d={box(66, 283, 140, 48)} fill={face} />
      <Path d={DOORS} fill={ink} /><Path d={DOORS} fill="#FFC75A" opacity={night} />
      <Path d={COLUMNS} fill={lit} stroke={ink} strokeWidth={0.5} strokeOpacity={0.6} />
      <Path d={box(63, 280, 146, 4)} fill={lit} /><Path d={box(66, 292.500, 140, 1)} fill={ink} />
      <Path d={FRIEZE} fill={GOLD} />
      {/* Tambour et coupole */}
      <Path d={box(99, 263, 74, 18)} fill={face} /><Path d={DRUM} fill="none" stroke={GOLD} strokeWidth={0.9} />
      <Path d={box(96, 260.500, 80, 3)} fill={lit} /><Path d={box(104, 255, 64, 6)} fill={shade} />
      <Path d={DOME} fill={face} /><Path d={DOME_NET} fill="none" stroke={GOLD} strokeWidth={0.8} opacity={0.85} />
      <Path d="M135.200 215V199H136.800V215Z" fill={GOLD} /><Circle cx={136} cy={211} r={2.600} fill={GOLD} /><Circle cx={136} cy={205} r={1.700} fill={GOLD} />
      <Path d={crescent(136, 195, 4.200)} fill={GOLD} />
      {/* Minaret */}
      <Path d={box(MX - 6, 314, MW + 12, 18)} fill={face} /><Path d={box(MX - 8, 311, MW + 16, 3.500)} fill={lit} />
      <Path d={arch(MX + MW / 2, 332, 11, 15)} fill={night > 0.15 ? GOLD : ink} />
      <Path d={SHAFT} fill={face} />
      <Path d={LATTICE} fill="none" stroke={ink} strokeWidth={0.8} />
      <Path d={GALLERIES} fill={ink} /><Path d={GALLERIES} fill="#FFD27A" opacity={night} />
      <Path d={SLITS} fill={lit} /><Path d={SLITS} fill={ink} opacity={0.85} /><Path d={SLITS} fill="#FFC75A" opacity={night} />
      <Path d={`M${MX} 122V318M${MX + MW} 122V318`} stroke={lit} strokeWidth={1.600} />
      {/* Lanterne vitrée du sommet */}
      <Path d={box(MX - 3, 119, MW + 6, 4)} fill={lit} />
      <Path d={box(MX + 4, 97, MW - 8, 22)} fill={GOLD} fillOpacity={0.55 + night * 0.45} />
      <Path d={`M${MX + 4} 97V119M${MX + 9} 97V119M${MX + 14} 97V119M${MX + 19} 97V119M${MX + 24} 97V119M${MX + 4} 108H${MX + 24}`} stroke={lit} strokeWidth={1.200} />
      <Path d={box(MX + 1, 94, MW - 2, 3.500)} fill={lit} /><Path d={box(MX + 8.500, 85, 11, 9)} fill={face} /><Path d={box(MX + 7, 83, 14, 2.400)} fill={lit} />
      <Path d={`M${MX + 13.200} 83V67h1.600V83Z`} fill={GOLD} /><Circle cx={MX + 14} cy={79} r={2.400} fill={GOLD} /><Circle cx={MX + 14} cy={73} r={1.600} fill={GOLD} />
      <Path d={crescent(MX + 14, 63, 4.200)} fill={GOLD} />
      {/* Éclairage nocturne, du sol vers le ciel */}
      {night > 0 && <Path d={`${SHAFT}${box(66, 283, 140, 48)}${DOME}`} fill={`url(#${id}up)`} opacity={night * 0.75} />}
    </G>
  );
}

/** Baie d'Alger et Grande Mosquée (Djamaa el Djazaïr), vues d'un palais des Mille et Une Nuits. */
function AlgiersView({ minute, times }: { minute: number; times: Record<PrayerName, Date> | null }) {
  const scene = useMemo(() => {
    const now = new Date(minute * 60_000);
    return sceneAt(now, times ?? roughTimes(now));
  }, [minute, times?.fajr.getTime()]);
  const { colors: k, lights, stars } = scene;
  const { x } = orbit(scene.progress);
  const glint = scene.body === 'sun' ? '#FFE3A0' : '#D9D3FF';
  const fill = [StyleSheet.absoluteFill, { pointerEvents: 'none' as const }];
  const canvas = { width: '100%', height: '100%', viewBox: `0 0 ${W} ${H}`, style: StyleSheet.absoluteFill } as const;
  return (
    <View style={fill} aria-hidden>
      <Svg {...canvas}>
        <Defs>
          <LinearGradient id="heaven" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={k.zenith} /><Stop offset="0.55" stopColor={k.middle} /><Stop offset="1" stopColor={k.horizon} />
          </LinearGradient>
        </Defs>
        <Rect width={W} height={SHORE} fill="url(#heaven)" />
        {stars > 0.02 && STARS.map((s, i) => <Circle key={i} cx={s.x * 4} cy={s.y * 2.6} r={s.r} fill="#fff" opacity={s.o * stars} />)}
      </Svg>
      <Orb body={scene.body} progress={scene.progress} horizon={k.horizon} />
      <Svg {...canvas}>
        <Defs>
          <LinearGradient id="bay" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={k.sea} /><Stop offset="0.75" stopColor={k.deep} /><Stop offset="1" stopColor={k.deep} /></LinearGradient>
          <LinearGradient id="haze" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={k.horizon} stopOpacity={0} /><Stop offset="1" stopColor={k.horizon} stopOpacity={0.55} /></LinearGradient>
        </Defs>
        {lights < 0.3 && <Path d="M196 178q5 -6 9 0q5 -6 9 0M222 164q4 -5 7 0q4 -5 7 0M232 190q3 -4 6 0q3 -4 6 0" fill="none" stroke={k.lit} strokeWidth={1.600} strokeLinecap="round" />}
        <Path d={HILL} fill={k.hill} />
        <Path d={CASBAH} fill={k.casbah} /><Path d={CASBAH_SHADE} fill={k.hill} opacity={0.55} /><Path d={CASBAH_LIGHTS} fill={k.hill} />
        <Path d={CASBAH_LIGHTS} fill="#FFC75A" opacity={lights} />
        <Rect y={250} width={W} height={SHORE - 250} fill="url(#haze)" />
        <Mosque scene={scene} id="m" />
        <Rect y={330} width={W} height={16} fill={k.hill} /><Rect y={330} width={W} height={1.500} fill={GOLD} opacity={0.7} />
        <Path d={PALMS} fill={k.deep} />
        {/* La baie et ses reflets */}
        <Rect y={SHORE + 3} width={W} height={H - SHORE} fill="url(#bay)" />
        <G transform={`translate(0 ${SHORE + 3 + 332 * 0.42}) scale(1 -0.42)`} opacity={0.14}><Mosque scene={scene} id="r" /></G>
        <Path d={range(11).map((i) => { const w = 9 + i * 3.200; return `M${x - w / 2 + (i % 2 ? 3 : -3)} ${351 + i * 9}h${w}`; }).join('')} stroke={glint} strokeWidth={2.200} strokeLinecap="round" opacity={Math.abs(x - 200) < 105 ? 0.2 : 0.42} />
        <Path d={RIPPLES} stroke={k.horizon} strokeWidth={1} strokeLinecap="round" opacity={0.3} />
        <Path d={`${boat(54, 382, 1)}${boat(350, 372, 0.8)}`} fill={k.deep} />
        <Path d={`${sail(54, 382, 1)}${sail(350, 372, 0.8)}`} fill={k.lit} />
        <Path d="M66 380V346M359.600 370V342" stroke={k.deep} strokeWidth={1.200} />
      </Svg>
      <Svg {...canvas}>
        <Defs><LinearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={NIGHT[0]} /><Stop offset="1" stopColor="#2C1A52" /></LinearGradient></Defs>
        <Path d={FRAME} fill="url(#wall)" />
        <Path d={OPENING} fill="none" stroke={GOLD} strokeWidth={2.200} />
        <Path d={scallops(6)} fill="none" stroke={GOLD} strokeWidth={0.8} opacity={0.7} />
        <Path d={VINES} fill="none" stroke={GOLD} strokeWidth={1} opacity={0.7} />
        <Path d={JEWELS} fill={NIGHT[1]} stroke={GOLD} strokeWidth={1.200} />
        {[[24, 26], [376, 26]].map(([cx, cy]) => <Ellipse key={cx} cx={cx} cy={cy} rx={4} ry={4} fill={GOLD} />)}
      </Svg>
    </View>
  );
}
export const Algiers = memo(AlgiersView, (a, b) => a.minute === b.minute && a.times?.fajr.getTime() === b.times?.fajr.getTime());
