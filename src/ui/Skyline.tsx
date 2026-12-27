import { memo } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { mix, type SkyColors } from '../lib/sky';
import { FLEET, Sailboat, Waves } from './Algiers';
import { Sparkles } from './Madinah';
import { CAPITALS, type Capital, type CapitalId } from './cities/capitals';
import { disc, type Layer } from './cities/shapes';
import { Birds, box, CANVAS, FILL, H, LAYER, orbit, PalaceArch, palm, range, sameScene, SHORE, Sky, tilt, useLoop, useScene, W, type SceneProps } from './sceneKit';
import { GOLD } from './theme';

// ---------- Paysages communs ----------
const wavy = (y: (x: number) => number) => `M-10 ${SHORE}V${y(-10).toFixed(1)}${range(42).map((i) => `L${i * 10} ${y(i * 10).toFixed(1)}`).join('')}V${SHORE}Z`;
const hillY = (x: number, p: number) => 266 - 16 * Math.sin(x / 47 + p) - 11 * Math.sin(x / 23 + p * 2.3);
const duneY = (x: number, p: number) => 300 - 14 * Math.sin(x / 52 + p) - 6 * Math.sin(x / 26 + p);
const PEAKS = [[-10, 256], [22, 226], [48, 246], [82, 204], [112, 238], [140, 214], [172, 242], [212, 208], [246, 240], [284, 198], [318, 236], [350, 212], [384, 244], [410, 228]];
const PEAKS_PATH = `M-10 ${SHORE}L${PEAKS.map((p) => p.join(' ')).join('L')}V${SHORE}Z`;
const SNOW = PEAKS.filter(([, y]) => y < 230).map(([x, y]) => `M${x} ${y}L${x - 15} ${y + 17}L${x - 7} ${y + 14}L${x - 2} ${y + 21}L${x + 5} ${y + 13}L${x + 15} ${y + 18}Z`).join('');
const FOLDS = PEAKS.filter(([, y]) => y < 230).map(([x, y]) => `M${x} ${y}L${x + 14} ${y + 40}L${x + 4} ${y + 70}L${x + 40} ${y + 76}Z`).join('');

interface House { x: number; y: number; w: number; h: number }
const block = (n: number, seed: number, base: (i: number) => House) => range(n).map((i) => base(i + seed));
function town(kind: NonNullable<Capital['town']>, seed: number) {
  const list = kind === 'towers'
    ? block(24, seed, (i) => ({ x: (i * 61.803) % 400 - 6, w: 13 + (i * 7) % 11, h: 34 + (i * 37) % 62, y: 0 })).map((b) => ({ ...b, y: SHORE - b.h }))
    : block(74, seed, (i) => ({ x: (i * 61.803) % 404 - 6, w: 11 + (i * 7) % 7, h: 11 + (i * 5) % 8, y: 286 + (i * 37) % 40 })).sort((a, b) => a.y - b.y);
  return {
    walls: list.map((b) => box(b.x, b.y, b.w, b.h)).join(''),
    shade: list.map((b) => box(b.x + b.w * 0.66, b.y, b.w * 0.34, b.h)).join(''),
    roofs: kind === 'roofs' ? list.map((b) => `M${b.x - 1.5} ${b.y}L${b.x + b.w / 2} ${b.y - 6}L${b.x + b.w + 1.5} ${b.y}Z`).join('') : '',
    windows: list.map((b, i) => (kind === 'towers' ? range(Math.floor(b.h / 11)).filter((j) => (i + j) % 3).map((j) => box(b.x + 3 + ((i + j) % 2) * 4, b.y + 5 + j * 10, 2, 3)).join('') : box(b.x + 2.4, b.y + 4, 2, 3))).join(''),
  };
}

const bushy = (x: number, y: number, z: number) => `${box(x - 1.4 * z, y - 16 * z, 2.8 * z, 16 * z)}${disc(x, y - 24 * z, 11 * z, 12 * z)}${disc(x - 7 * z, y - 18 * z, 7 * z)}${disc(x + 7 * z, y - 18 * z, 7 * z)}`;
const TREE = {
  palm: (x: number, y: number, z: number) => palm(x, y, 38 * z, z),
  round: bushy,
  cypress: (x: number, y: number, z: number) => `${box(x - 1.2 * z, y - 6 * z, 2.4 * z, 6 * z)}M${x} ${y - 46 * z}Q${x + 11 * z} ${y - 16 * z} ${x + 4 * z} ${y - 4 * z}H${x - 4 * z}Q${x - 11 * z} ${y - 16 * z} ${x} ${y - 46 * z}Z`,
  pine: (x: number, y: number, z: number) => `${box(x - 1.3 * z, y - 30 * z, 2.6 * z, 30 * z)}${disc(x, y - 32 * z, 16 * z, 6.5 * z)}${disc(x - 5 * z, y - 36 * z, 9 * z, 5 * z)}${disc(x + 6 * z, y - 36 * z, 9 * z, 5 * z)}`,
};
const PLACES = [[20, 346, 1], [38, 344, 0.72], [54, 343, 0.55], [346, 343, 0.55], [362, 344, 0.72], [381, 346, 1]];
const JOINTS = `${range(23).map((i) => `M${200 + (i - 11) * 17} ${SHORE + 4}L${200 + (i - 11) * 78} ${H}`).join('')}${range(11).map((i) => `M0 ${(SHORE + 8 + i * 6 + i * i * 1.35).toFixed(1)}H${W}`).join('')}`;
const LAWNS = `M-4 ${SHORE + 4}H164L96 ${H}H-4ZM404 ${SHORE + 4}H236L304 ${H}H404Z`;

// ---------- Monuments ----------
/** Couleur propre d'une matière, prise dans la lumière du moment. */
const inLight = (color: string, k: SkyColors, night: number) => mix(mix(color, k.lit, 0.16), k.shade, 0.06 + night * 0.36);

function Monuments({ layers, k, night }: { layers: Layer[]; k: SkyColors; night: number }) {
  const paint = (name: string) => {
    if (name[0] === '*') return mix(mix(name.slice(1), k.shade, 0.05), '#FFC658', night * 0.4);
    if (name[0] === '#') return inLight(name, k, night);
    if (name === 'win') return mix(mix(k.shade, k.deep, 0.35), '#FFC75A', night);
    if (name === 'dim') return mix(k.shade, k.deep, 0.35);
    if (name === 'gold') return GOLD;
    return name === 'shade' ? k.shade : mix(k.lit, '#FFDF9E', night * 0.3);
  };
  return <>{layers.map(([name, d, stroke], i) => (stroke
    ? <Path key={i} d={d} fill="none" stroke={paint(name)} strokeWidth={stroke} strokeLinejoin="round" opacity={name === 'dim' ? 0.4 : 1} />
    : <Path key={i} d={d} fill={paint(name)} opacity={name === 'dim' ? 0.36 : 1} />))}</>;
}

function Trees({ kind, active, color }: { kind: keyof typeof TREE; active: boolean; color: string }) {
  const clock = useLoop(6400, active, 0);
  return (
    <>
      {[0, 1].map((side) => (
        <Animated.View key={side} style={[StyleSheet.absoluteFill, { transformOrigin: `50% ${(345 / H) * 100}%`, transform: [{ skewX: tilt(clock, kind === 'palm' ? 2.2 : 1, side * 0.3) }] }]}>
          <Svg {...CANVAS}><Path d={PLACES.slice(side * 3, side * 3 + 3).map(([x, y, z]) => TREE[kind](x, y, z)).join('')} fill={color} /></Svg>
        </Animated.View>
      ))}
    </>
  );
}

function SkylineView({ id, minute, times, active, scale, still }: SceneProps & { id: CapitalId }) {
  const scene = useScene(minute, times);
  const { colors: k, lights, sparkle } = scene;
  const city = CAPITALS[id] as Capital;
  const seed = Object.keys(CAPITALS).indexOf(id);
  const { x } = orbit(scene.progress);
  const land = city.land ? mix(k.hill, inLight(city.land, k, lights), 0.5) : k.hill;
  const relief = city.relief === 'hills' ? wavy((q) => hillY(q, seed)) : city.relief === 'dunes' ? wavy((q) => duneY(q, seed)) : PEAKS_PATH;
  const back = city.town && town(city.town, seed);
  const wall = city.town === 'towers' ? mix(k.casbah, k.hill, 0.45) : k.casbah;
  const garden = city.ground === 'garden';
  const water = city.ground === 'water';
  return (
    <View style={FILL} aria-hidden>
      <Sky scene={scene} still={still} />
      <Svg {...LAYER}>
        <Defs>
          <LinearGradient id="skGround" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={water ? k.sea : k.casbah} /><Stop offset="0.2" stopColor={water ? k.sea : k.hill} /><Stop offset="0.5" stopColor={k.deep} /><Stop offset="1" stopColor={k.deep} />
          </LinearGradient>
          <LinearGradient id="skHaze" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={k.horizon} stopOpacity={0} /><Stop offset="1" stopColor={k.horizon} stopOpacity={0.55} /></LinearGradient>
          <LinearGradient id="skLawn" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={mix(k.hill, '#4E9A5A', 0.55)} /><Stop offset="0.5" stopColor={mix(k.deep, '#2E7D4F', 0.25)} /><Stop offset="1" stopColor={k.deep} /></LinearGradient>
        </Defs>
        {city.relief && <Path d={relief} fill={land} />}
        {(city.relief === 'peaks' || city.relief === 'snow') && <Path d={FOLDS} fill={k.deep} opacity={0.14} />}
        {city.relief === 'snow' && <Path d={SNOW} fill={k.lit} opacity={0.9} />}
        {back && (
          <>
            <Path d={back.walls} fill={wall} /><Path d={back.shade} fill={k.hill} opacity={0.5} />
            {back.roofs !== '' && <Path d={back.roofs} fill={inLight('#A9553F', k, lights)} />}
            <Path d={back.windows} fill={mix(k.hill, '#FFC75A', lights)} />
          </>
        )}
        <Rect y={235} width={W} height={SHORE - 235} fill="url(#skHaze)" />
        <Monuments layers={city.layers} k={k} night={lights} />
        <Rect y={SHORE - 2} width={W} height={H - SHORE + 2} fill="url(#skGround)" />
        <G transform={`translate(0 ${SHORE + 2 + 340 * 0.4}) scale(1 -0.4)`} opacity={0.24}><Monuments layers={city.layers} k={k} night={lights} /></G>
        {garden && <Path d={LAWNS} fill="url(#skLawn)" />}
        {garden && <Path d={`M164 ${SHORE + 4}L96 ${H}M236 ${SHORE + 4}L304 ${H}`} stroke={k.lit} strokeWidth={2} opacity={0.4} />}
        {city.ground === 'plaza' && <Path d={JOINTS} stroke={k.lit} strokeWidth={0.7} opacity={0.22} />}
        {!garden && <Path d={range(11).map((i) => { const w = 10 + i * 4; return `M${x - w / 2 + (i % 2 ? 4 : -4)} ${354 + i * 9}h${w}`; }).join('')} stroke={scene.body === 'sun' ? '#FFE3A0' : '#D9D3FF'} strokeWidth={2.400} strokeLinecap="round" opacity={0.32} />}
        <Rect y={SHORE - 3} width={W} height={7} fill={k.hill} /><Rect y={SHORE - 3} width={W} height={1.500} fill={GOLD} opacity={0.7} />
        {lights > 0.1 && range(9).map((i) => <G key={i} opacity={lights}><Circle cx={24 + i * 44} cy={SHORE + 1} r={5} fill="#FFC75A" opacity={0.3} /><Circle cx={24 + i * 44} cy={SHORE + 1} r={1.500} fill="#FFE3A0" /></G>)}
      </Svg>
      {water && <Waves scale={scale} active={active} color={k.lit} />}
      {city.boats && FLEET.map((b) => <Sailboat key={b.y} boat={b} scale={scale} active={active} colors={k} />)}
      {city.trees && <Trees kind={city.trees} active={active} color={mix(k.deep, '#2E7D4F', 0.3)} />}
      {lights < 0.3 && <Birds scale={scale} active={active} color={k.lit} />}
      {sparkle > 0.02 && <Sparkles strength={sparkle} active={active} groups={city.glints.map((g) => [g])} />}
      <PalaceArch />
    </View>
  );
}
export const Skyline = memo(SkylineView, (a, b) => a.id === b.id && sameScene(a, b));
