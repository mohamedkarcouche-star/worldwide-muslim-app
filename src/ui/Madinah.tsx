import { memo } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import type { Scene, SkyColors } from '../lib/sky';
import {
  Birds, box, CANVAS, crescent, dome, FILL, H, LAYER, orbit, PalaceArch, palm, range, sameScene, SHORE, Sky, spark, tilt, useLoop, useScene, W,
  type SceneProps,
} from './sceneKit';
import { GOLD } from './theme';

const GREEN = '#1F9A5C';

// Le mont Uhud, au loin.
const UHUD = `M-10 ${SHORE}V262L18 248L42 254L70 236L104 244L132 230L160 240L190 233L226 243L262 229L296 241L330 234L360 247L386 243L410 256V${SHORE}Z`;
const UHUD_FOLDS = 'M70 236L62 262L78 280M132 230L126 252L140 274M262 229L254 254L270 276M330 234L326 256L340 278M190 233L196 256';

// Minaret : base carrée, étage octogonal, fût rond, lanternon et croissant.
const minaret = (x: number, y: number, h: number, w: number) => {
  const at = (k: number) => y - h * k;
  const tier = (from: number, to: number, k: number) => box(x - (w * k) / 2, at(to), w * k, h * (to - from));
  const ledge = (at0: number, k: number) => `M${x - (w * k) / 2} ${at(at0)}l${-w * 0.16} ${-w * 0.2}v${-w * 0.16}h${w * k + w * 0.32}v${w * 0.16}l${-w * 0.16} ${w * 0.2}Z`;
  const shaft = [tier(0, 0.4, 1), tier(0.4, 0.64, 0.78), tier(0.64, 0.82, 0.56), tier(0.82, 0.9, 0.34)];
  const half = (from: number, to: number, k: number) => box(x + w * k * 0.12, at(to), w * k * 0.38, h * (to - from));
  return {
    body: shaft.join(''),
    shade: [half(0, 0.4, 1), half(0.4, 0.64, 0.78), half(0.64, 0.82, 0.56), half(0.82, 0.9, 0.34)].join(''),
    ledges: ledge(0.4, 1) + ledge(0.64, 0.78) + ledge(0.82, 0.56),
    windows: [0.1, 0.2, 0.3].map((k) => box(x - w * 0.16, at(k) - h * 0.045, w * 0.32, h * 0.05)).join('') + [0.47, 0.55].map((k) => box(x - w * 0.12, at(k) - h * 0.04, w * 0.24, h * 0.045)).join('') + box(x - w * 0.08, at(0.77), w * 0.16, h * 0.07),
    cap: dome(x, at(0.9), w * 0.5, h * 0.06) + box(x - 0.6, at(0.985), 1.2, h * 0.03) + crescent(x, at(1), w * 0.17),
  };
};
const MINARETS = [minaret(136, 262, 86, 9), minaret(278, 262, 86, 9), minaret(36, 300, 128, 13), minaret(364, 300, 128, 13), minaret(94, 302, 176, 17), minaret(306, 302, 176, 17)];
const join = (key: keyof (typeof MINARETS)[number], from: number, to: number) => MINARETS.slice(from, to).map((m) => m[key]).join('');

// Le Dôme vert sur son tambour, et la coupole argentée voisine.
const GREEN_DOME = 'M173 236C165 212 178 192 206 184C234 192 247 212 239 236Z';
const RIBS = [-0.78, -0.42, 0, 0.42, 0.78].map((k) => `M${206 + k * 33} 236C${206 + k * 41} 212 ${206 + k * 27} 194 206 184`).join('');
const DRUM = box(172, 236, 68, 20);
const DRUM_WINDOWS = range(8).map((i) => { const x = 178.5 + i * 7.9; return `M${x - 2} 253V244a2 2.600 0 0 1 4 0V253Z`; }).join('');
const SILVER = 'M243 250C238 236 246 226 259 221C272 226 280 236 275 250Z';
const ROOF_DOMES = [58, 122, 156, 290, 338].map((x) => dome(x, 263, 20, 12)).join('');

// Façade : longue galerie d'arcs à claveaux alternés, couronnée de merlons.
const WALL = box(10, 262, 380, 76);
const MERLONS = range(48).map((i) => `M${12 + i * 7.9} 262v-4l2.500 -3l2.500 3v4Z`).join('');
const ARCHES = range(15).map((i) => 24 + i * 25.15);
const opening = (x: number, w: number, top: number) => `M${x - w} 338V${top + w}a${w} ${w * 1.1} 0 0 1 ${w * 2} 0V338Z`;
const BAYS = ARCHES.map((x) => opening(x, 8.2, 290)).join('');
const VOUSSOIRS = ARCHES.map((x) => `M${x - 9.8} 300a9.800 10.600 0 0 1 19.600 0`).join('');
const OCULI = ARCHES.map((x) => `M${x - 2.6} 279a2.600 2.600 0 1 0 5.200 0a2.600 2.600 0 1 0 -5.200 0Z`).join('');
const COURSES = 'M10 270H390M10 285H390';
const GATES = [box(80, 266, 28, 72), box(292, 266, 28, 72)].join('');
const GATE_DOORS = [opening(94, 9, 280), opening(306, 9, 280)].join('');

// Le parvis de marbre : damier qui fuit vers la mosquée.
const JOINTS = `${range(23).map((i) => `M${200 + (i - 11) * 17} ${SHORE}L${200 + (i - 11) * 78} ${H}`).join('')}${range(11).map((i) => `M0 ${(SHORE + 5 + i * 6 + i * i * 1.35).toFixed(1)}H${W}`).join('')}`;
const CARPET = `M150 ${SHORE}H250L330 ${H}H70Z`;

// Les grands parasols du parvis, de part et d'autre : [x, pied, échelle].
const UMBRELLAS = [[128, 350, 0.62], [272, 350, 0.62], [96, 366, 0.92], [304, 366, 0.92], [50, 394, 1.4], [350, 394, 1.4]];
/** `open` : 0 replié comme une fleur, 1 déployé. */
function umbrella([x, y, z]: number[], open: number) {
  const top = y - 50 * z;
  const w = (2.6 + 27 * open) * z;
  const edge = top + (22 - 20 * open) * z; // bord de la toile, qui remonte en s'ouvrant
  const p = (dx: number, py: number) => `${(x + dx).toFixed(1)} ${py.toFixed(1)}`;
  return {
    pole: box(x - 1.1 * z, top, 2.2 * z, 50 * z) + `M${p(-4 * z, y)}h${8 * z}l${-1.6 * z} ${-5 * z}h${-4.8 * z}Z`,
    canvas: `M${p(0, top - 5 * z)}Q${p(-w * 0.55, top - 2 * z)} ${p(-w, edge)}Q${p(-w * 0.5, edge + (3 + 5 * open) * z)} ${p(0, top + 12 * z)}Q${p(w * 0.5, edge + (3 + 5 * open) * z)} ${p(w, edge)}Q${p(w * 0.55, top - 2 * z)} ${p(0, top - 5 * z)}Z`,
    under: `M${p(-w, edge)}Q${p(-w * 0.5, edge + (3 + 5 * open) * z)} ${p(0, top + 12 * z)}Q${p(w * 0.5, edge + (3 + 5 * open) * z)} ${p(w, edge)}Q${p(0, edge + 1.5 * z)} ${p(-w, edge)}Z`,
    folds: `M${p(0, top - 5 * z)}L${p(-w * 0.45, edge + 1.5 * z)}M${p(0, top - 5 * z)}L${p(w * 0.45, edge + 1.5 * z)}`,
    tip: { x, y: top - 6.5 * z, r: 1.5 * z },
    lamp: { x, y: y - 24 * z, r: 2 * z },
  };
}

const PALMS = [[palm(18, 346, 40), palm(66, 344, 28, 0.8)], [palm(382, 346, 40), palm(334, 344, 28, 0.8)]];
const GLINTS = [
  [[206, 186, 8], [94, 160, 6], [364, 214, 5], [259, 224, 5]],
  [[190, 206, 6], [306, 128, 8], [36, 175, 6], [128, 262, 5]],
  [[94, 128, 8], [228, 214, 6], [278, 180, 5], [350, 262, 5]],
  [[306, 168, 6], [206, 178, 6], [136, 180, 5], [364, 174, 6]],
];

function Mosque({ scene, id }: { scene: Scene; id: string }) {
  const { lit, shade, horizon, middle } = scene.colors;
  const night = scene.lights;
  const stone = `url(#${id}stone)`;
  const towers = (from: number, to: number) => (
    <>
      <Path d={join('body', from, to)} fill={stone} /><Path d={join('shade', from, to)} fill={shade} opacity={0.55} />
      <Path d={join('body', from, to)} fill={`url(#${id}up)`} opacity={night * 0.9} />
      <Path d={join('windows', from, to)} fill={shade} /><Path d={join('windows', from, to)} fill="#FFD27A" opacity={night} />
      <Path d={join('ledges', from, to)} fill={lit} stroke={GOLD} strokeWidth={0.5} /><Path d={join('ledges', from, to)} fill="#FFC75A" opacity={night * 0.55} />
      <Path d={join('cap', from, to)} fill={GOLD} />
    </>
  );
  return (
    <G>
      <Defs>
        <LinearGradient id={`${id}stone`} x1="0" y1="0" x2="1" y2="0"><Stop offset="0" stopColor={lit} /><Stop offset="1" stopColor={lit} stopOpacity={1} /></LinearGradient>
        <LinearGradient id={`${id}up`} x1="0" y1="1" x2="0" y2="0"><Stop offset="0" stopColor="#FFC766" stopOpacity={0.55} /><Stop offset="1" stopColor="#FFE9B8" stopOpacity={0.2} /></LinearGradient>
        <LinearGradient id={`${id}green`} x1="0" y1="0" x2="1" y2="0.3"><Stop offset="0" stopColor="#53C688" /><Stop offset="0.45" stopColor={GREEN} /><Stop offset="1" stopColor="#0E5F39" /></LinearGradient>
        <RadialGradient id={`${id}halo`} cx="50%" cy="50%" r="50%"><Stop offset="0" stopColor="#7CF0B0" stopOpacity={0.5} /><Stop offset="1" stopColor="#7CF0B0" stopOpacity={0} /></RadialGradient>
      </Defs>
      {towers(0, 2)}
      <Path d={ROOF_DOMES} fill={shade} /><Path d={ROOF_DOMES} fill={lit} opacity={0.45} />
      {/* Coupole argentée */}
      <Path d={SILVER} fill={shade} /><Path d={SILVER} fill="#fff" opacity={0.3 - night * 0.15} /><Path d="M259 221V250M250 250C248 238 252 228 259 221M268 250C270 238 266 228 259 221" fill="none" stroke={lit} strokeWidth={0.7} opacity={0.7} />
      <Path d={box(242, 250, 34, 12)} fill={lit} /><Path d={`${box(258.500, 213, 1, 8)}${crescent(259, 211, 2.400)}`} fill={GOLD} />
      {/* Le Dôme vert */}
      <Circle cx={206} cy={216} r={64} fill={`url(#${id}halo)`} opacity={night} />
      <Path d={DRUM} fill={stone} /><Path d={DRUM} fill={GREEN} opacity={0.35} /><Path d={DRUM_WINDOWS} fill={shade} /><Path d={DRUM_WINDOWS} fill="#FFD27A" opacity={night} />
      <Path d={GREEN_DOME} fill={`url(#${id}green)`} /><Path d={GREEN_DOME} fill={shade} opacity={0.12 + night * 0.08} />
      <Path d={RIBS} fill="none" stroke="#9BE8BE" strokeWidth={0.8} opacity={0.55} />
      <Path d="M172 236H240" stroke={GOLD} strokeWidth={1.600} /><Path d="M172 256H240" stroke={GOLD} strokeWidth={1} />
      <Path d={box(205.300, 168, 1.400, 16)} fill={GOLD} /><Circle cx={206} cy={180} r={2.200} fill={GOLD} /><Circle cx={206} cy={174.500} r={1.500} fill={GOLD} /><Path d={crescent(206, 165, 3.800)} fill={GOLD} />
      {/* Galerie */}
      <Path d={MERLONS} fill={lit} /><Path d={WALL} fill={stone} /><Path d={WALL} fill={horizon} opacity={0.1} />
      <Path d={box(10, 285, 380, 53)} fill={shade} opacity={0.28} />
      <Path d={WALL} fill={`url(#${id}up)`} opacity={night * 0.75} />
      <Path d={COURSES} stroke={GOLD} strokeWidth={0.9} opacity={0.75} />
      <Path d={BAYS} fill={shade} /><Path d={BAYS} fill={middle} opacity={0.35} /><Path d={BAYS} fill="#FFC75A" opacity={night * 0.85} />
      <Path d={VOUSSOIRS} fill="none" stroke={lit} strokeWidth={3.200} /><Path d={VOUSSOIRS} fill="none" stroke="#8C4A4A" strokeWidth={3.200} strokeDasharray="2.6 2.6" opacity={0.65} />
      <Path d={OCULI} fill={shade} /><Path d={OCULI} fill="#FFD27A" opacity={night} />
      <Path d={GATES} fill={stone} /><Path d={GATES} fill="none" stroke={GOLD} strokeWidth={1} /><Path d={GATE_DOORS} fill={shade} /><Path d={GATE_DOORS} fill="#FFC75A" opacity={0.25 + night * 0.7} />
      {towers(2, 6)}
    </G>
  );
}

function Umbrellas({ open, colors: k, lights }: { open: number; colors: SkyColors; lights: number }) {
  return (
    <Svg {...LAYER}>
      <Defs><RadialGradient id="umbrellaGlow" cx="50%" cy="50%" r="50%"><Stop offset="0" stopColor="#FFE3A0" stopOpacity={0.8} /><Stop offset="1" stopColor="#FFC75A" stopOpacity={0} /></RadialGradient></Defs>
      {UMBRELLAS.map((u) => {
        const { pole, canvas, under, folds, tip, lamp } = umbrella(u, open);
        return (
          <G key={u[0]}>
            <Path d={pole} fill={k.shade} /><Path d={pole} fill={GOLD} opacity={0.35} />
            <Path d={canvas} fill={k.lit} /><Path d={under} fill={k.shade} opacity={0.6} /><Path d={folds} stroke={GOLD} strokeWidth={0.8 * u[2]} opacity={0.8} />
            <Path d={canvas} fill="none" stroke={GOLD} strokeWidth={0.7 * u[2]} />
            <Circle cx={tip.x} cy={tip.y} r={tip.r} fill={GOLD} />
            {lights > 0.1 && <G opacity={lights}><Circle cx={lamp.x} cy={lamp.y} r={lamp.r * 7} fill="url(#umbrellaGlow)" /><Circle cx={lamp.x} cy={lamp.y} r={lamp.r} fill="#FFF3C9" /></G>}
          </G>
        );
      })}
    </Svg>
  );
}

function Breeze({ active, color }: { active: boolean; color: string }) {
  const clock = useLoop(6400, active, 0);
  return (
    <>
      {PALMS.map((grove, i) => (
        <Animated.View key={i} style={[StyleSheet.absoluteFill, { transformOrigin: `50% ${(345 / H) * 100}%`, transform: [{ skewX: tilt(clock, 2.2, i * 0.3) }] }]}>
          <Svg {...CANVAS}><Path d={grove.join('')} fill={color} /></Svg>
        </Animated.View>
      ))}
    </>
  );
}

/** Éclats dorés, en groupes qui s'allument tour à tour. */
export function Sparkles({ strength, active, groups = GLINTS }: { strength: number; active: boolean; groups?: number[][][] }) {
  const clock = useLoop(4800, active, 0);
  return (
    <View style={[StyleSheet.absoluteFill, { opacity: strength }]}>
      {groups.map((group, g) => {
        const peak = 0.14 + (g % 4) * 0.24;
        const rest = g % 2 ? 0.5 : 0.15;
        return (
          <Animated.View key={g} style={[StyleSheet.absoluteFill, { opacity: clock.interpolate({ inputRange: [0, peak - 0.13, peak, peak + 0.13, 1], outputRange: [rest, 0.1, 1, 0.1, rest] }) }]}>
            <Svg {...CANVAS}><Path d={group.map(spark).join('')} fill="#FFFBE6" /></Svg>
          </Animated.View>
        );
      })}
    </View>
  );
}

/** La mosquée du Prophète à Médine : Dôme vert, minarets, et parasols qui s'ouvrent le jour et se referment le soir. */
function MadinahView({ minute, times, active, scale, still }: SceneProps) {
  const scene = useScene(minute, times);
  const { colors: k, lights } = scene;
  const { x } = orbit(scene.progress);
  const open = Math.min(1, Math.max(0, 1 - (lights - 0.25) / 0.35));
  return (
    <View style={FILL} aria-hidden>
      <Sky scene={scene} still={still} />
      <Svg {...LAYER}>
        <Defs>
          <LinearGradient id="marble" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={k.casbah} /><Stop offset="0.16" stopColor={k.hill} /><Stop offset="0.45" stopColor={k.deep} /><Stop offset="1" stopColor={k.deep} /></LinearGradient>
          <LinearGradient id="desert" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={k.horizon} stopOpacity={0} /><Stop offset="1" stopColor={k.horizon} stopOpacity={0.55} /></LinearGradient>
        </Defs>
        <Path d={UHUD} fill={k.hill} /><Path d={UHUD} fill="#9A5B4B" opacity={0.28} /><Path d={UHUD_FOLDS} fill="none" stroke={k.deep} strokeWidth={1.200} opacity={0.3} />
        <Rect y={225} width={W} height={SHORE - 225} fill="url(#desert)" />
        <Mosque scene={scene} id="n" />
        <Rect y={SHORE - 4} width={W} height={H - SHORE + 4} fill="url(#marble)" />
        <G transform={`translate(0 ${SHORE - 4 + 338 * 0.42}) scale(1 -0.42)`} opacity={0.24}><Mosque scene={scene} id="o" /></G>
        <Path d={CARPET} fill={lights > 0.3 ? '#FFC75A' : '#fff'} opacity={0.07} />
        <Path d={JOINTS} stroke={k.lit} strokeWidth={0.7} opacity={0.22} />
        <Path d={range(9).map((i) => { const w = 12 + i * 5; return `M${x - w / 2} ${350 + i * 9}h${w}`; }).join('')} stroke={scene.body === 'sun' ? '#FFE3A0' : '#D9D3FF'} strokeWidth={2.200} strokeLinecap="round" opacity={0.28} />
      </Svg>
      <Breeze active={active} color={k.deep} />
      <Umbrellas open={open} colors={k} lights={lights} />
      {lights < 0.3 && <Birds scale={scale} active={active} color={k.lit} />}
      {scene.sparkle > 0.02 && <Sparkles strength={scene.sparkle} active={active} />}
      <PalaceArch />
    </View>
  );
}
export const Madinah = memo(MadinahView, sameScene);
