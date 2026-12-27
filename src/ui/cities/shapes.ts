import { box, crescent, poly, range } from '../sceneKit';

/** Un tracé et sa peinture. Avec une épaisseur, c'est un trait. */
export type Layer = [paint: string, d: string, stroke?: number];
/** Peintures : une couleur « #… » (teintée par la lumière du moment), « *#… » (illuminée la nuit) ou un nom.
 *  lit/shade : pierre claire/ombrée · dim : ombre légère · win : fenêtre, allumée la nuit · gold : dorure. */

/** Bloc centré sur x, posé sur `base`. */
export const B = (x: number, base: number, w: number, h: number) => box(x - w / 2, base - h, w, h);
export const hemi = (x: number, base: number, w: number, h = w / 2) => `M${x - w / 2} ${base}A${w / 2} ${h} 0 0 1 ${x + w / 2} ${base}Z`;
export const onion = (x: number, base: number, w: number, h: number) =>
  `M${x - w * 0.4} ${base}C${x - w * 0.62} ${base - h * 0.3} ${x - w * 0.5} ${base - h * 0.66} ${x} ${base - h}C${x + w * 0.5} ${base - h * 0.66} ${x + w * 0.62} ${base - h * 0.3} ${x + w * 0.4} ${base}Z`;
export const cone = (x: number, base: number, w: number, h: number) => `M${x - w / 2} ${base}L${x} ${base - h}L${x + w / 2} ${base}Z`;
/** Tronc : large en bas, étroit en haut. */
export const taper = (x: number, base: number, w: number, top: number, h: number) => poly([x - w / 2, base], [x - top / 2, base - h], [x + top / 2, base - h], [x + w / 2, base]);
/** Ouverture en arc brisé. */
export const arc = (x: number, base: number, w: number, h: number) =>
  `M${x - w / 2} ${base}V${base - h + w * 0.6}Q${x - w / 2} ${base - h + w * 0.2} ${x} ${base - h}Q${x + w / 2} ${base - h + w * 0.2} ${x + w / 2} ${base - h + w * 0.6}V${base}Z`;
/** Ouverture en plein cintre. */
export const bay = (x: number, base: number, w: number, h: number) => `M${x - w / 2} ${base}V${base - h + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${base}Z`;
export const disc = (x: number, y: number, r: number, ry = r) => `M${x - r} ${y}a${r} ${ry} 0 1 0 ${r * 2} 0a${r} ${ry} 0 1 0 ${-r * 2} 0Z`;
/** Répète un tracé de x0 à x1. */
export const row = (n: number, x0: number, x1: number, draw: (x: number, i: number) => string) => range(n).map((i) => draw(n > 1 ? x0 + ((x1 - x0) * i) / (n - 1) : x0, i)).join('');
/** Grille de fenêtres dans un bloc centré. */
export const windows = (x: number, base: number, w: number, h: number, cols: number, rows: number, ww = 1.8, wh = 2.8) =>
  range(rows).map((j) => row(cols, x - w / 2, x + w / 2, (cx) => box(cx - ww / 2, base - (h * j) / Math.max(1, rows - 1) - wh, ww, wh))).join('');
export const merlons = (x0: number, x1: number, y: number, step = 6, w = 3.4, h = 4) => row(Math.round((x1 - x0) / step), x0 + step / 2, x1 - step / 2, (x) => box(x - w / 2, y - h, w, h));
export const finial = (x: number, y: number, s = 1): Layer => ['gold', `${box(x - 0.5 * s, y - 9 * s, s, 9 * s)}${disc(x, y - 3 * s, 1.5 * s)}${crescent(x, y - 11 * s, 2.6 * s)}`];
const half = (x: number, base: number, w: number, h: number) => box(x + w * 0.1, base - h, w * 0.4, h);

/** Minaret ottoman : crayon fin, balcons, flèche de plomb. */
export const pencil = (x: number, base: number, h: number, w = 6, balconies = 2, stone = 'lit'): Layer[] => [
  [stone, B(x, base, w, h * 0.8) + B(x, base, w * 1.5, h * 0.14)],
  ['dim', half(x, base, w, h * 0.8)],
  [stone, range(balconies).map((i) => { const y = base - h * (0.74 - i * 0.19); return poly([x - w * 0.5, y + w * 0.6], [x - w, y], [x - w, y - w * 0.35], [x + w, y - w * 0.35], [x + w, y], [x + w * 0.5, y + w * 0.6]); }).join('')],
  ['#6F7F96', cone(x, base - h * 0.8, w * 1.15, h * 0.19)],
  finial(x, base - h * 0.98, w / 9),
];
/** Minaret carré du Maghreb, avec lanternon. */
export const square = (x: number, base: number, h: number, w: number, stone = 'lit', tile = '#2E8C6A'): Layer[] => [
  [stone, B(x, base, w, h * 0.78) + B(x, base - h * 0.78, w * 0.5, h * 0.14)],
  ['dim', half(x, base, w, h * 0.78) + half(x, base - h * 0.78, w * 0.5, h * 0.14)],
  [tile, B(x, base - h * 0.68, w * 0.86, h * 0.06)],
  [stone, merlons(x - w / 2, x + w / 2, base - h * 0.78, w / 5, w / 8, w * 0.14)],
  ['win', arc(x, base - h * 0.44, w * 0.42, h * 0.15) + arc(x, base - h * 0.16, w * 0.34, h * 0.13)],
  ['gold', range(3).map((i) => `M${x - w * 0.36} ${base - h * (0.4 - i * 0.012)}h${w * 0.72}`).join(''), 0.5],
  [tile, hemi(x, base - h * 0.92, w * 0.5, w * 0.3)],
  finial(x, base - h * 0.95, w / 22),
];
/** Minaret à étages : carré, octogone, fût, lanternon. */
export const tiers = (x: number, base: number, h: number, w: number, stone = 'lit', cap = 'gold'): Layer[] => {
  const t = [[0, 0.4, 1], [0.4, 0.66, 0.76], [0.66, 0.84, 0.54], [0.84, 0.9, 0.3]];
  return [
    [stone, t.map(([a, b, k]) => B(x, base - h * a, w * k, h * (b - a))).join('')],
    ['dim', t.map(([a, b, k]) => half(x, base - h * a, w * k, h * (b - a))).join('')],
    [stone, [[0.4, 1.3], [0.66, 1.05], [0.84, 0.78]].map(([a, k]) => B(x, base - h * a, w * k, w * 0.22)).join('')],
    ['win', [0.12, 0.25, 0.47, 0.71].map((a, i) => arc(x, base - h * a, w * (0.3 - i * 0.03), h * 0.08)).join('')],
    [cap, onion(x, base - h * 0.9, w * 0.5, h * 0.07)], finial(x, base - h * 0.96, w / 14),
  ];
};
/** Coupole sur tambour, avec nervures claires. */
export const cupola = (x: number, base: number, w: number, h: number, color: string, drum = 0, shape = onion, top = true): Layer[] => [
  ...(drum ? [['lit', B(x, base, w * 0.86, drum)], ['win', row(Math.max(3, Math.round(w / 9)), x - w * 0.34, x + w * 0.34, (cx) => arc(cx, base - drum * 0.12, w * 0.06 + 0.8, drum * 0.75))]] as Layer[] : []),
  [color, shape(x, base - drum, w, h)],
  ['dim', `M${x + w * 0.12} ${base - drum}C${x + w * 0.3} ${base - drum - h * 0.4} ${x + w * 0.2} ${base - drum - h * 0.75} ${x} ${base - drum - h}${shape === onion ? `C${x + w * 0.5} ${base - drum - h * 0.66} ${x + w * 0.62} ${base - drum - h * 0.3} ${x + w * 0.4} ${base - drum}Z` : `A${w / 2} ${h} 0 0 1 ${x + w / 2} ${base - drum}Z`}`],
  ...(top ? [finial(x, base - drum - h, Math.max(0.7, w / 48))] : []),
];
/** Tour de bureaux vitrée. */
export const tower = (x: number, base: number, w: number, h: number, color = '#7FA8C4', cols = 3): Layer[] => [
  [color, B(x, base, w, h)], ['dim', half(x, base, w, h)], ['win', windows(x, base - 5, w * 0.66, h - 13, cols, Math.round(h / 9))],
];
/** Colonnade : fûts et entablement. */
export const colonnade = (x0: number, x1: number, base: number, h: number, n: number, w = 3): Layer[] => [
  ['shade', box(x0, base - h, x1 - x0, h)], ['win', box(x0 + 2, base - h * 0.8, x1 - x0 - 4, h * 0.8)], ['lit', row(n, x0 + w / 2, x1 - w / 2, (x) => box(x - w / 2, base - h, w, h))], ['lit', box(x0 - 2, base - h - 4, x1 - x0 + 4, 5)],
];
export const arcade = (x0: number, x1: number, base: number, h: number, n: number, stone = 'lit', shape = arc): Layer[] => {
  const w = (x1 - x0) / n;
  return [[stone, box(x0, base - h, x1 - x0, h)], ['win', row(n, x0 + w / 2, x1 - w / 2, (x) => shape(x, base, w * 0.62, h * 0.72))], ['gold', `M${x0} ${base - h + 1.5}H${x1}`, 0.9]];
};
