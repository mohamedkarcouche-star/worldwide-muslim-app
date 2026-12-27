import { memo, type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import type { PrayerName } from '../lib/prayer';
import { roughTimes, sceneAt, type Scene, type SkyColors } from '../lib/sky';
import { GOLD, NIGHT } from './theme';

/** Dimensions du dessin. */
export const W = 400;
export const H = 550;
const SHORE = 342;

// ---------- Tracés, calculés une seule fois ----------
const dome = (x: number, y: number, w: number, h: number) => `M${x - w / 2} ${y}Q${x - w / 2} ${y - h * 0.8} ${x} ${y - h}Q${x + w / 2} ${y - h * 0.8} ${x + w / 2} ${y}Z`;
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

// Contours relevés sur une photo de la Djamaa el Djazaïr, vue d'angle.
/** Place de la mosquée dans le paysage : taille, décalage, sol. */
const SIZE = 0.75;
const SHIFT = 20;
const PLACE = `translate(${SHIFT} ${330 * (1 - SIZE)}) scale(${SIZE})`;
const poly = (...pts: number[][]) => `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;
// Minaret : tour carrée, bande d'entrelacs coupée de fenêtres, grand cube de verre au sommet.
const TOWER_SIDE = poly([98.4, 148], [103.6, 146], [103.6, 262], [98.4, 262]);
const TOWER_FRONT = box(103.6, 146, 22.7, 116);
const GLASS_SIDE = poly([98.4, 114.5], [103.6, 112], [103.6, 146], [98.4, 148]);
const GLASS_FRONT = box(103.6, 112, 22.7, 34);
const GLASS_GRID = `${range(8).map((i) => `M103.6 ${115.5 + i * 4}h22.7`).join('')}${range(5).map((i) => `M${107.4 + i * 3.8} 112v34`).join('')}`;
const PANELS = [150, 180.5, 211].map((y) => box(110.2, y, 9.6, 24.5)).join('');
const PANEL_NET = [150, 180.5, 211].map((y) => range(6).map((k) => `M110.2 ${y + 0.3 + k * 4}l4.8 4l4.8 -4M110.2 ${y + 4.3 + k * 4}l4.800 -4l4.800 4`).join('')).join('');
const WINDOWS = [174.5, 205].map((y) => box(110.2, y, 9.6, 6)).join('');
const SIDE_PANELS = box(100, 152, 2.1, 100);
// Coupole surbaissée, ajourée : nervures et résille calculées sur une demi-sphère.
const DOME = 'M164.500 242V234A49.500 40 0 0 1 263.500 234V242Z';
const onDome = (lon: number, lat: number) => `${(214 + 49.5 * Math.cos(lat) * Math.sin(lon)).toFixed(1)} ${(234 - 40 * Math.sin(lat)).toFixed(1)}`;
const domeLine = (from: number, twist: number) => {
  const pts = range(15).map((i) => { const lat = (i / 14) * 1.5; return { lon: from + twist * lat, lat }; }).filter(({ lon }) => Math.abs(lon) <= Math.PI / 2);
  return pts.length > 1 ? `M${pts.map(({ lon, lat }) => onDome(lon, lat)).join('L')}` : '';
};
const DOME_NET = range(33).map((i) => domeLine(-3.2 + i * 0.2, 0.9) + domeLine(-3.2 + i * 0.2, -0.9)).join('');
const DOME_RIBS = [-1.15, -0.5, 0.12, 0.75, 1.3].map((lon) => domeLine(lon, 0.25) + domeLine(lon, -0.25)).join('');
// Salle de prière : haut bloc de pierre posé sur un socle plus large.
const HALL_SIDE = poly([82.9, 253.5], [136.2, 220.5], [136.2, 279], [82.9, 278]);
const HALL_FRONT = poly([136.2, 220.5], [363.4, 243.3], [363.4, 296], [136.2, 279]);
const FINS = range(6).map((i) => { const x = 88 + i * 8; const y = 253.5 - (x - 82.9) * 0.619; return poly([x, y + 1.5], [x + 3.4, y - 0.4], [x + 1.4, 277]); }).join('');
const FACETS = range(8).map((i) => { const x = 160 + i * 25; const y = 220.5 + (x - 136.2) * 0.1; return poly([x, y + 1], [x + 3.2, y + 1.3], [x + (i % 2 ? 10 : -5), y + 48]); }).join('');
const BASE_SIDE = poly([-4, 306.5], [82.9, 275.6], [82.9, 332], [-4, 332]);
const BASE_FRONT = poly([82.9, 275.6], [136.2, 278], [363.4, 294.3], [363.4, 332], [82.9, 332]);
const BASE_FINS = range(13).map((i) => { const x = 14 + i * 5.3; return `M${x} ${(306 - (x + 4) * 0.355).toFixed(1)}V${(316 - (x + 4) * 0.2).toFixed(1)}`; }).join('');
const SMALL_WINDOWS = range(25).map((i) => box(102 + i * 5.9, 311, 2.3, 6)).join('');
const COURSES = 'M82.900 285L250 299M82.900 306H252M82.900 320H252M137 236L363 258M137 250L363 272M137 264L363 285';
// Portique : colonnes blanches évasées comme des tulipes.
const PORTICO = box(253, 295, 94, 36);
const TULIPS = range(9).map((i) => { const x = 253.500 + i * 11.6; return `M${x - 0.900} 331V311C${x - 1} 303 ${x - 3.600} 299 ${x - 5.800} 295H${x + 5.800}C${x + 3.600} 299 ${x + 1} 303 ${x + 0.900} 311V331Z`; }).join('');

// Scintillement : éclats posés sur les arêtes, répartis en groupes qui s'allument tour à tour.
const GLINTS = [
  [[126, 112, 9], [214, 194, 7], [82, 254, 5], [282, 296, 5], [330, 241, 6], [184, 212, 4]],
  [[103, 128, 6], [240, 206, 7], [136, 221, 9], [318, 304, 5], [115, 208, 5], [46, 290, 5]],
  [[115, 177, 7], [196, 199, 5], [172, 226, 5], [262, 232, 7], [259, 297, 5], [110, 253, 5]],
  [[104, 113, 6], [226, 220, 6], [300, 238, 7], [152, 262, 5], [120, 140, 5], [341, 300, 5]],
];
const GLINTS_PLACED = GLINTS.map((group) => group.map(([x, y, q]) => [SHIFT + x * SIZE, 330 - (330 - y) * SIZE, q * 0.85]));
const spark = ([x, y, size]: number[]) => { const q = size * 1.7; return `M${x} ${y - q}Q${x} ${y} ${x + q} ${y}Q${x} ${y} ${x} ${y + q}Q${x} ${y} ${x - q} ${y}Q${x} ${y} ${x} ${y - q}Z`; };

// Maqam Echahid, le mémorial des martyrs : trois palmes de béton dressées sur la colline (repère de la photo, réduit).
const MARTYRS = { x: 331, y: 249, k: 0.09 };
const PALM_BACK = 'M587 770V650Q640 560 662 430Q690 560 745 650V770Z';
const PALM_LEFT = 'M571 113L603 115L594 75C602 80 612 120 620 150C640 230 655 330 658 440C650 540 600 650 530 770H330V720C420 690 465 660 500 610C530 570 552 530 567 490C578 400 578 250 571 113Z';
const PALM_RIGHT = 'M745 113L716 115L724 75C716 80 708 110 704 130C685 230 670 330 668 440C680 540 720 650 800 770H1000V720C905 690 865 660 830 610C795 570 775 535 762 500C748 400 746 250 745 113Z';
const PALM_EDGES = 'M571 113L603 115C625 230 640 320 638 380C600 430 580 470 567 490C578 400 578 250 571 113ZM745 113L716 115C697 200 685 300 690 380C720 440 745 480 762 500C748 400 746 250 745 113Z';
const PALM_TOWER = 'M632 235Q632 182 659 180Q686 182 686 235L678 440H645Z';
const GROVE = range(13).map((i) => { const x = 292 + i * 6.4; const q = 4 + (i * 5) % 4; const y = 250 + Math.max(0, Math.abs(i - 6) - 3) * 1.8; return `M${x - q} ${y}a${q} ${q} 0 1 0 ${q * 2} 0a${q} ${q} 0 1 0 ${-q * 2} 0Z`; }).join('');

// Alger la Blanche : maisons cubiques de la casbah, étagées sur les collines.
const hill = (x: number) => 292 - 52 * Math.exp(-(((x - 30) / 70) ** 2)) - 46 * Math.exp(-(((x - 334) / 62) ** 4)) - 14 * Math.exp(-(((x - 215) / 60) ** 2));
const HILL = `M-10 ${SHORE}V${hill(-10)}${range(43).map((i) => `L${i * 10 - 10} ${(hill(i * 10 - 10)).toFixed(1)}`).join('')}V${SHORE}Z`;
const HOUSES = range(120).map((i) => {
  const x = (i * 61.803) % 400;
  const w = 9 + ((i * 7) % 6);
  const top = hill(x + w / 2);
  const y = top - 5 + ((i * 37) % 100) / 100 * (SHORE - 16 - top);
  return { x: x - 2, y, w, h: 9 + ((i * 5) % 7) };
}).filter((h) => Math.abs(h.x + h.w / 2 - MARTYRS.x) > 42 || h.y > hill(h.x + h.w / 2) + 20).sort((a, b) => a.y - b.y);
const CASBAH = HOUSES.map((h) => box(h.x, h.y, h.w, h.h)).join('');
const CASBAH_SHADE = HOUSES.map((h) => box(h.x + h.w * 0.66, h.y, h.w * 0.34, h.h)).join('');
const CASBAH_LIGHTS = HOUSES.map((h) => box(h.x + 2.2, h.y + 3.4, 1.8, 2.8)).join('');

const palm = (x: number, y: number, h: number, z = 1) => {
  const t = y - h;
  const leaves = [[-15, 3], [-12, -6], [-5, -11], [5, -11], [12, -6], [15, 3], [-9, 9], [9, 9]]
    .map((leaf) => leaf.map((v) => v * z)).map(([dx, dy]) => `M${x} ${t}Q${x + dx * 0.55} ${t + dy - 6 * z} ${x + dx} ${t + dy}Q${x + dx * 0.5} ${t + dy - 1.500} ${x} ${t + 2}Z`).join('');
  const trunk = 1.6 * z;
  return `M${x - trunk} ${y}Q${x + 1} ${y - h / 2} ${x - trunk / 2} ${t}H${x + trunk / 2}Q${x + 1 + trunk} ${y - h / 2} ${x + trunk} ${y}Z${leaves}`;
};
// Allée de palmiers, tout le long de la façade.
const AVENUE = range(12).map((i) => palm(50 + i * 21.5, 339, i % 2 ? 25 : 32, 0.66)).join('');
const PALMS = [palm(26, 344, 32), palm(303, 344, 42), palm(320, 344, 29), palm(368, 344, 34), palm(382, 344, 46)].join('');
const boat = (x: number, y: number, k: number) =>
  `M${x - 15 * k} ${y}H${x + 16 * k}Q${x + 11 * k} ${y + 6 * k} ${x + 5 * k} ${y + 6 * k}H${x - 8 * k}Q${x - 13 * k} ${y + 5 * k} ${x - 15 * k} ${y}Z`;
const sail = (x: number, y: number, k: number) => `M${x + 12 * k} ${y - 2 * k}L${x - 10 * k} ${y - 2 * k}Q${x + 4 * k} ${y - 14 * k} ${x + 9 * k} ${y - 34 * k}Q${x + 15 * k} ${y - 16 * k} ${x + 12 * k} ${y - 2 * k}Z`;
// La mer : crêtes de vagues de plus en plus larges vers le premier plan.
const wave = (row: number) => {
  const y = 354 + row * 5 + row * row * 0.62;
  const l = 9 + row * 2.1;
  return range(Math.ceil(420 / l)).filter((i) => (i * 7 + row * 5) % 11 > 3).map((i) => `M${(i * l - (row % 2) * l * 0.5).toFixed(1)} ${y.toFixed(1)}q${(l / 2).toFixed(1)} ${(-l * 0.32).toFixed(1)} ${l.toFixed(1)} 0`).join('');
};
const WAVES_FAR = range(9).map(wave).join('');
const WAVES_NEAR = range(5).map((i) => wave(i + 9)).join('');
// La baie : la côte s'incurve de part et d'autre de l'eau.
const COAST = 'M-4 344H118C84 348 58 356 46 370C38 380 20 388 -4 392ZM404 344H284C322 350 346 366 358 388C366 404 382 420 404 430Z';
const BEACH = 'M160 336C140 340 128 342 118 344C84 348 58 356 46 370C38 380 20 388 -4 392M244 336C262 340 274 342 284 344C322 350 346 366 358 388C366 404 382 420 404 430';
const VILLAS = [[372, 372, 13, 13], [386, 378, 14, 17], [364, 357, 11, 10], [379, 356, 12, 11], [18, 362, 11, 10], [30, 354, 10, 9], [376, 392, 11, 12]];
const LAMPS = [[96, 349], [74, 354], [56, 362], [312, 350], [332, 358], [348, 371], [361, 390], [376, 410]];
// L'Amirauté : jetée, arcades et phare.
const PIER = 'M-4 396H92Q100 397 98 403L92 409H-4Z';
const ADMIRALTY = range(4).map((i) => arch(24 + i * 11, 396, 8, 12)).join('');
const TOWER = 'M76 396L78.500 357H87.500L90 396Z';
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
  const { lit, shade, middle, zenith } = scene.colors;
  const fromLeft = scene.progress < 0.5;
  const night = scene.lights;
  const side = `url(#${id}side)`;
  const front = `url(#${id}front)`;
  return (
    <G transform={PLACE}>
      <Defs>
        <LinearGradient id={`${id}front`} x1="0" y1="0" x2="1" y2="0.25">
          <Stop offset="0" stopColor={lit} /><Stop offset="0.45" stopColor={lit} /><Stop offset="1" stopColor={fromLeft ? shade : lit} />
        </LinearGradient>
        <LinearGradient id={`${id}side`} x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor={fromLeft ? lit : shade} /><Stop offset="1" stopColor={shade} />
        </LinearGradient>
        <LinearGradient id={`${id}glass`} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#fff" stopOpacity={0.75} /><Stop offset="0.5" stopColor={middle} stopOpacity={0.6} /><Stop offset="1" stopColor={zenith} stopOpacity={0.8} />
        </LinearGradient>
        <LinearGradient id={`${id}up`} x1="0" y1="1" x2="0" y2="0">
          <Stop offset="0" stopColor="#FFC766" stopOpacity={0.55} /><Stop offset="1" stopColor="#FFC766" stopOpacity={0.05} />
        </LinearGradient>
      </Defs>
      {/* Minaret */}
      <Path d={TOWER_SIDE} fill={side} /><Path d={TOWER_FRONT} fill={front} />
      <Path d={SIDE_PANELS} fill={GOLD} opacity={0.7} />
      <Path d={PANELS} fill={shade} /><Path d={PANELS} fill={GOLD} opacity={0.45} /><Path d={PANEL_NET} fill="none" stroke={GOLD} strokeWidth={0.9} />
      <Path d={WINDOWS} fill={middle} /><Path d={WINDOWS} fill="#FFD27A" opacity={night} />
      <Path d={GLASS_SIDE} fill={zenith} /><Path d={GLASS_SIDE} fill="#fff" opacity={0.25} />
      <Path d={GLASS_FRONT} fill={zenith} /><Path d={GLASS_FRONT} fill={`url(#${id}glass)`} />
      <Path d={box(108.500, 114, 12.900, 32)} fill={shade} opacity={0.55} />
      <Path d={`${GLASS_FRONT}${GLASS_SIDE}`} fill="#FFC75A" opacity={night * 0.8} />
      <Path d={GLASS_GRID} fill="none" stroke={lit} strokeWidth={0.7} opacity={0.8} />
      <Path d="M98.400 114.500L103.600 112H126.300V146H103.600L98.400 148ZM103.600 112V146" fill="none" stroke={GOLD} strokeWidth={1.100} />
      {/* Coupole ajourée */}
      <Path d={DOME} fill={shade} /><Path d={DOME} fill={GOLD} opacity={0.18 + night * 0.6} />
      <Path d={DOME_NET} fill="none" stroke={lit} strokeWidth={0.9} />
      <Path d={DOME_RIBS} fill="none" stroke={lit} strokeWidth={2} />
      <Path d="M164.500 234A49.500 40 0 0 1 263.500 234" fill="none" stroke={GOLD} strokeWidth={1.600} />
      <Path d="M213.300 195V181h1.400V195Z" fill={GOLD} /><Circle cx={214} cy={191} r={2.200} fill={GOLD} /><Circle cx={214} cy={186} r={1.500} fill={GOLD} />
      <Path d={crescent(214, 177.500, 3.600)} fill={GOLD} />
      {/* Salle de prière */}
      <Path d={HALL_SIDE} fill={side} /><Path d={FINS} fill={lit} opacity={0.7} />
      <Path d={HALL_FRONT} fill={front} /><Path d={FACETS} fill={shade} opacity={0.4} />
      <Path d={BASE_SIDE} fill={side} /><Path d={BASE_FINS} stroke={lit} strokeWidth={1.500} opacity={0.75} />
      <Path d={BASE_FRONT} fill={front} />
      <Path d="M82.900 275.600L136.200 278L363.400 294.300V297.500L136.200 281L82.900 278.600Z" fill={shade} opacity={0.45} />
      <Path d={COURSES} stroke={shade} strokeWidth={0.6} opacity={0.4} />
      <Path d={SMALL_WINDOWS} fill={shade} /><Path d={SMALL_WINDOWS} fill="#FFC75A" opacity={night} />
      {/* Portique */}
      <Path d={PORTICO} fill={shade} /><Path d={PORTICO} fill="#FFC75A" opacity={night * 0.9} />
      <Path d={TULIPS} fill={lit} />
      {night > 0 && <Path d={`${HALL_FRONT}${BASE_FRONT}`} fill={`url(#${id}up)`} opacity={night * 0.7} />}
      <Path d="M82.900 253.500L136.200 220.500L363.400 243.300M-4 306.500L82.900 275.600" fill="none" stroke={GOLD} strokeWidth={1.200} />
    </G>
  );
}

/** Mémorial des martyrs, au loin : adouci par la brume du moment. */
function Martyrs({ scene }: { scene: Scene }) {
  const { lit, shade, horizon } = scene.colors;
  const green = Math.max(0, (scene.lights - 0.3) / 0.7); // éteint après le lever du soleil
  return (
    <G transform={`translate(${MARTYRS.x - 660 * MARTYRS.k} ${MARTYRS.y - 770 * MARTYRS.k}) scale(${MARTYRS.k})`}>
      <Defs>
        <RadialGradient id="greenHalo" cx="50%" cy="50%" r="50%"><Stop offset="0" stopColor="#2BE88A" stopOpacity={0.55} /><Stop offset="1" stopColor="#2BE88A" stopOpacity={0} /></RadialGradient>
        <LinearGradient id="greenLight" x1="0" y1="1" x2="0" y2="0"><Stop offset="0" stopColor="#B6FFD2" stopOpacity={0.9} /><Stop offset="0.45" stopColor="#35E08A" stopOpacity={0.65} /><Stop offset="1" stopColor="#1FC776" stopOpacity={0.45} /></LinearGradient>
      </Defs>
      <Circle cx={660} cy={480} r={620} fill="url(#greenHalo)" opacity={green} />
      <Path d="M657 185V56" stroke={shade} strokeWidth={13} />
      <Path d={PALM_BACK} fill={shade} /><Path d={PALM_TOWER} fill={lit} /><Path d="M640 262h42M660 285V415" stroke={shade} strokeWidth={14} />
      <Path d={PALM_LEFT} fill={lit} /><Path d={PALM_RIGHT} fill={lit} /><Path d={PALM_EDGES} fill={shade} opacity={0.75} />
      {[PALM_BACK, PALM_TOWER, PALM_LEFT, PALM_RIGHT].map((d) => <Path key={d} d={d} fill={horizon} opacity={0.22} />)}
      {/* Le soir, éclairage vert comme à Alger */}
      {[PALM_BACK, PALM_TOWER, PALM_LEFT, PALM_RIGHT].map((d) => <Path key={d} d={d} fill="#0E9A57" opacity={green * 0.62} />)}
      {[PALM_TOWER, PALM_LEFT, PALM_RIGHT].map((d) => <Path key={d} d={d} fill="url(#greenLight)" opacity={green} />)}
      <Path d={PALM_EDGES} fill="#04532F" opacity={green * 0.5} />
    </G>
  );
}

/** Horloge qui tourne en boucle de 0 à 1 ; figée sur `still` si les animations sont réduites. */
function useLoop(duration: number, active: boolean, still: number) {
  const clock = useRef(new Animated.Value(0)).current;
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
const STEPS = range(17).map((i) => i / 16);
const sway = (clock: Animated.Value, amount: number, phase = 0) =>
  clock.interpolate({ inputRange: STEPS, outputRange: STEPS.map((v) => amount * Math.sin(2 * Math.PI * (v + phase))) });
const tilt = (clock: Animated.Value, degrees: number, phase = 0) =>
  clock.interpolate({ inputRange: STEPS, outputRange: STEPS.map((v) => `${(degrees * Math.sin(2 * Math.PI * (v + phase))).toFixed(3)}deg`) });
const CANVAS = { width: '100%', height: '100%', viewBox: `0 0 ${W} ${H}` } as const;

// Voiliers : départ, bord gauche et bord droit de la route, hauteur sur l'eau, taille, durée de l'aller-retour, houle.
const FLEET = [
  { start: 160, left: 118, right: 284, y: 372, z: 0.55, lap: 150000, swell: 5200 },
  { start: 214, left: 132, right: 312, y: 385, z: 0.75, lap: 124000, swell: 6100 },
  { start: 262, left: 128, right: 314, y: 404, z: 1.15, lap: 96000, swell: 7000 },
];
function Sailboat({ boat: b, scale, active, colors }: { boat: (typeof FLEET)[number]; scale: number; active: boolean; colors: SkyColors }) {
  const route = useLoop(b.lap, active, 0);
  const swell = useLoop(b.swell, active, 0);
  const lap = 2 * (b.right - b.left);
  const [toRight, toLeft] = [((b.right - b.start) / lap) * 0.94, ((b.right - b.start + b.right - b.left) / lap) * 0.94 + 0.03];
  const inputRange = [0, toRight, toRight + 0.03, toLeft, toLeft + 0.03, 1];
  const at = (v: number) => (v - b.start) * scale;
  const x = route.interpolate({ inputRange, outputRange: [0, at(b.right), at(b.right), at(b.left), at(b.left), 0] });
  const facing = route.interpolate({ inputRange, outputRange: [1, 1, -1, -1, 1, 1] });
  const size = 44 * b.z;
  return (
    <Animated.View style={{ position: 'absolute', left: (b.start - size / 2) * scale, top: (b.y - size * 0.84) * scale, width: size * scale, height: size * scale * 1.2, transform: [{ translateX: x }, { translateY: sway(swell, 1.3 * b.z * scale) }] }}>
      <Animated.View style={{ flex: 1, transformOrigin: '50% 70%', transform: [{ scaleX: facing }, { rotate: tilt(swell, 2.6, 0.2) }] }}>
        <Svg width="100%" height="100%" viewBox="-22 -37 44 52.8">
          <Path d="M-13 9h24M-8 13h17" stroke={colors.lit} strokeWidth={1.400} strokeLinecap="round" opacity={0.5} />
          <Path d="M12.500 0V-36" stroke={colors.deep} strokeWidth={1.300} />
          <Path d={sail(0, 0, 1)} fill={colors.lit} /><Path d={boat(0, 0, 1)} fill={colors.deep} />
        </Svg>
      </Animated.View>
    </Animated.View>
  );
}

/** Vagues : deux nappes qui glissent l'une contre l'autre. */
function Waves({ scale, active, color }: { scale: number; active: boolean; color: string }) {
  const clock = useLoop(7600, active, 0);
  return (
    <>
      {[{ d: WAVES_FAR, w: 1.1, o: 0.5, m: 4 }, { d: WAVES_NEAR, w: 1.5, o: 0.24, m: -7 }].map(({ d, w, o, m }) => (
        <Animated.View key={m} style={[StyleSheet.absoluteFill, { transform: [{ translateX: sway(clock, m * scale) }, { translateY: sway(clock, 1.6 * scale, 0.25) }] }]}>
          <Svg {...CANVAS}><Path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} /></Svg>
        </Animated.View>
      ))}
    </>
  );
}

function Birds({ scale, active, color }: { scale: number; active: boolean; color: string }) {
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

/** Palmiers dans la brise : ils plient à partir du sol. */
function Palms({ active, color }: { active: boolean; color: string }) {
  const breeze = useLoop(6400, active, 0);
  return (
    <>
      {[{ d: AVENUE, y: 339, a: 2.6, p: 0 }, { d: PALMS, y: 344, a: 2.2, p: 0.3 }].map(({ d, y, a, p }) => (
        <Animated.View key={y} style={[StyleSheet.absoluteFill, { transformOrigin: `50% ${(y / H) * 100}%`, transform: [{ skewX: tilt(breeze, a, p) }] }]}>
          <Svg {...CANVAS}><Path d={d} fill={color} /></Svg>
        </Animated.View>
      ))}
    </>
  );
}

const LAMP = { x: 83, y: 351 };
const REACH = 350;
// Le faisceau tourne à plat : vu d'ici, son cercle est écrasé par la perspective.
const beamBox = {
  position: 'absolute', left: `${((LAMP.x - REACH) / W) * 100}%`, top: `${((LAMP.y - REACH) / H) * 100}%`,
  width: `${((2 * REACH) / W) * 100}%`, height: `${((2 * REACH) / H) * 100}%`,
} as const;
const cone = (angle: number) => {
  const a = (angle * Math.PI) / 180;
  return `M${REACH} ${REACH}L${2 * REACH} ${(REACH - REACH * Math.tan(a)).toFixed(1)}V${(REACH + REACH * Math.tan(a)).toFixed(1)}Z`;
};
const LIT_WALLS = [
  poly([98.4, 114.5], [103.6, 112], [126.3, 112], [126.3, 226.6], [98.4, 243.9]), 'M164.500 234A49.500 40 0 0 1 263.500 234L263.500 233.300L164.500 223.300Z',
  HALL_SIDE, HALL_FRONT, BASE_SIDE, BASE_FRONT,
];

/** Le phare de l'Amirauté : son faisceau fait le tour de la baie et éclaire la mosquée au passage. */
function Lighthouse({ strength, active, children }: { strength: number; active: boolean; children: ReactNode }) {
  const clock = useLoop(11000, active, 0.32);
  const rotate = clock.interpolate({ inputRange: [0, 1], outputRange: ['200deg', '560deg'] });
  const onMosque = clock.interpolate({ inputRange: [0, 0.2, 0.29, 0.36, 0.46, 1], outputRange: [0, 0, 1, 1, 0, 0] });
  const facing = clock.interpolate({ inputRange: [0, 0.6, 0.694, 0.79, 1], outputRange: [0.25, 0.25, 1, 0.25, 0.25] });
  return (
    <>
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: Animated.multiply(onMosque, strength) }]}>
        <Svg {...CANVAS}>
          <Defs><LinearGradient id="swept" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="364" y2="0"><Stop offset="0" stopColor="#FFF3C4" stopOpacity={0.62} /><Stop offset="0.5" stopColor="#FFEDB0" stopOpacity={0.46} /><Stop offset="1" stopColor="#FFE9A8" stopOpacity={0.25} /></LinearGradient></Defs>
          <G transform={PLACE}>{LIT_WALLS.map((d) => <Path key={d} d={d} fill="url(#swept)" />)}<Path d={DOME_RIBS} fill="none" stroke="#FFFBE6" strokeWidth={1.600} opacity={0.8} /></G>
        </Svg>
      </Animated.View>
      {children}
      <View style={[StyleSheet.absoluteFill, { overflow: 'hidden', opacity: strength }]}>
      <Animated.View style={[beamBox, { transform: [{ scaleY: 0.6 }, { rotate }] }]}>
        <Svg width="100%" height="100%" viewBox={`0 0 ${2 * REACH} ${2 * REACH}`}>
          <Defs><LinearGradient id="beam" gradientUnits="userSpaceOnUse" x1={REACH} y1="0" x2={2 * REACH} y2="0"><Stop offset="0" stopColor="#FFF6D0" stopOpacity={0.6} /><Stop offset="0.45" stopColor="#FFE9A8" stopOpacity={0.24} /><Stop offset="0.95" stopColor="#FFE9A8" stopOpacity={0} /></LinearGradient></Defs>
          {[14, 9.5, 5].map((a) => <Path key={a} d={cone(a)} fill="url(#beam)" opacity={0.6} />)}
        </Svg>
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: facing }]}>
        <Svg {...CANVAS}>
          <Defs><RadialGradient id="flare" cx="50%" cy="50%" r="50%"><Stop offset="0" stopColor="#FFFBE6" stopOpacity={1} /><Stop offset="0.3" stopColor="#FFE9A8" stopOpacity={0.6} /><Stop offset="1" stopColor="#FFD166" stopOpacity={0} /></RadialGradient></Defs>
          <Circle cx={LAMP.x} cy={LAMP.y} r={34} fill="url(#flare)" />
        </Svg>
      </Animated.View>
      </View>
    </>
  );
}

/** Éclats dorés sur la mosquée, le matin et le soir. */
function Sparkles({ strength, active }: { strength: number; active: boolean }) {
  const clock = useLoop(4800, active, 0);
  return (
    <View style={[StyleSheet.absoluteFill, { opacity: strength }]}>
      {GLINTS_PLACED.map((group, g) => {
        const peak = 0.14 + g * 0.24;
        return (
          <Animated.View key={g} style={[StyleSheet.absoluteFill, { opacity: clock.interpolate({ inputRange: [0, peak - 0.13, peak, peak + 0.13, 1], outputRange: [g % 2 ? 0.5 : 0.15, 0.1, 1, 0.1, g % 2 ? 0.5 : 0.15] }) }]}>
            <Svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`}>
              <Defs><RadialGradient id={`glow${g}`} cx="50%" cy="50%" r="50%"><Stop offset="0" stopColor="#FFE9A8" stopOpacity={0.85} /><Stop offset="1" stopColor="#FFD166" stopOpacity={0} /></RadialGradient></Defs>
              {group.map(([x, y, q]) => <Circle key={x} cx={x} cy={y} r={q * 2} fill={`url(#glow${g})`} />)}
              <Path d={group.map(spark).join('')} fill="#FFFBE6" />
            </Svg>
          </Animated.View>
        );
      })}
    </View>
  );
}

/** Baie d'Alger et Grande Mosquée (Djamaa el Djazaïr), vues d'un palais des Mille et Une Nuits. */
function AlgiersView({ minute, times, active, scale }: { minute: number; scale: number; active: boolean; times: Record<PrayerName, Date> | null }) {
  const scene = useMemo(() => {
    const now = new Date(minute * 60_000);
    return sceneAt(now, times ?? roughTimes(now));
  }, [minute, times?.fajr.getTime()]);
  const { colors: k, lights, stars } = scene;
  const { x } = orbit(scene.progress);
  const glint = scene.body === 'sun' ? '#FFE3A0' : '#D9D3FF';
  const fill = [StyleSheet.absoluteFill, { pointerEvents: 'none' as const, overflow: 'hidden' as const }];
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
          <LinearGradient id="bay" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={k.sea} /><Stop offset="0.22" stopColor={k.sea} /><Stop offset="0.62" stopColor={k.deep} /><Stop offset="1" stopColor={k.deep} /></LinearGradient>
          <LinearGradient id="haze" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={k.horizon} stopOpacity={0} /><Stop offset="1" stopColor={k.horizon} stopOpacity={0.55} /></LinearGradient>
        </Defs>
        <Path d={HILL} fill={k.hill} />
        <Martyrs scene={scene} /><Path d={GROVE} fill={k.hill} /><Path d={GROVE} fill={k.deep} opacity={0.35} />
        <Path d={CASBAH} fill={k.casbah} /><Path d={CASBAH_SHADE} fill={k.hill} opacity={0.55} /><Path d={CASBAH_LIGHTS} fill={k.hill} />
        <Path d={CASBAH_LIGHTS} fill="#FFC75A" opacity={lights} />
        <Rect y={250} width={W} height={SHORE - 250} fill="url(#haze)" />
        <Mosque scene={scene} id="m" />
        {/* La mer, les reflets et les vagues */}
        <Rect y={SHORE + 2} width={W} height={H - SHORE} fill="url(#bay)" />
        <G transform={`translate(0 ${SHORE + 2 + 332 * 0.3}) scale(1 -0.3)`} opacity={0.22}><Mosque scene={scene} id="r" /></G>
        <Path d={range(13).map((i) => { const w = 10 + i * 4; return `M${x - w / 2 + (i % 2 ? 4 : -4)} ${352 + i * 9}h${w}`; }).join('')} stroke={glint} strokeWidth={2.600} strokeLinecap="round" opacity={Math.abs(x - 200) < 105 ? 0.34 : 0.6} />
      </Svg>
      <Waves scale={scale} active={active} color={k.lit} />
      <Svg {...canvas}>
        {/* La côte de la baie */}
        <Path d={COAST} fill={k.hill} />
        <Path d={BEACH} fill="none" stroke={k.lit} strokeWidth={9} opacity={0.35} />
        <Path d={BEACH} fill="none" stroke="#F3D49B" strokeWidth={5} opacity={0.35 + (1 - lights) * 0.6} />
        <Path d={BEACH} fill="none" stroke="#fff" strokeWidth={1.300} strokeDasharray="14 4 7 5" transform="translate(0 4)" opacity={0.75} />
        <Rect y={330} width={W} height={16} fill={k.hill} /><Rect y={330} width={W} height={1.500} fill={GOLD} opacity={0.7} />
        {VILLAS.map(([vx, vy, w, h]) => (
          <G key={vx}><Path d={box(vx, vy, w, h)} fill={k.casbah} /><Path d={box(vx + w * 0.7, vy, w * 0.3, h)} fill={k.hill} opacity={0.5} />
            <Path d={box(vx + 2.500, vy + 3.500, 2.200, 3.400)} fill={lights > 0.15 ? '#FFC75A' : k.hill} /></G>
        ))}
        {lights > 0.1 && LAMPS.map(([lx, ly]) => <G key={lx} opacity={lights}><Circle cx={lx} cy={ly} r={4.500} fill="#FFC75A" opacity={0.3} /><Circle cx={lx} cy={ly} r={1.500} fill="#FFE3A0" /></G>)}
        
        {/* Jetée et phare de l'Amirauté */}
        <Path d={PIER} fill={k.shade} /><Path d={box(-4, 396, 98, 2)} fill={k.lit} />
        <Path d={box(18, 380, 46, 16)} fill={k.lit} /><Path d={ADMIRALTY} fill={lights > 0.15 ? GOLD : k.shade} /><Path d={box(16, 378, 50, 2.500)} fill={k.casbah} />
        <Path d={TOWER} fill={k.lit} /><Path d="M83 357H87.500L90 396H83Z" fill={k.shade} opacity={0.6} /><Path d="M77.600 371h10.800l.500 7h-11.800Z" fill="#A32A40" />
        <Path d={box(76.500, 355, 13, 2.500)} fill={k.casbah} /><Path d={box(79.500, 347, 7, 8)} fill="#FFD66B" /><Path d={dome(83, 347, 11, 7)} fill="#A32A40" />
        {lights > 0.1 && <Circle cx={LAMP.x} cy={LAMP.y} r={9} fill="#FFE3A0" opacity={0.35 * lights} />}
      </Svg>
      {FLEET.map((b) => <Sailboat key={b.y} boat={b} scale={scale} active={active} colors={k} />)}
      {lights > 0.3 ? <Lighthouse strength={(lights - 0.3) / 0.7} active={active}><Palms active={active} color={k.deep} /></Lighthouse> : <Palms active={active} color={k.deep} />}
      {lights < 0.3 && <Birds scale={scale} active={active} color={k.lit} />}
      {scene.sparkle > 0.02 && <Sparkles strength={scene.sparkle} active={active} />}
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
export const Algiers = memo(AlgiersView, (a, b) => a.minute === b.minute && a.active === b.active && a.scale === b.scale && a.times?.fajr.getTime() === b.times?.fajr.getTime());
