import geomagnetism from 'geomagnetism';

// Calculs de la boussole, sans capteur : vérifiés par les tests.

const RAD = Math.PI / 180;
export const turn = (degrees: number) => ((degrees % 360) + 360) % 360;
/** Plus court chemin de `from` à `to`, entre -180 et 180. */
export const shortest = (from: number, to: number) => turn(to - from + 180) - 180;

/**
 * Cap magnétique, d'après l'orientation du téléphone (alpha, bêta, gamma du W3C, en radians).
 * À plat, c'est la direction du haut du téléphone ; redressé, celle que vise son dos. Entre les deux, on passe en douceur.
 */
export function headingOf(alpha: number, beta: number, gamma: number): number {
  const [sa, ca, sb, cb, sg, cg] = [Math.sin(alpha), Math.cos(alpha), Math.sin(beta), Math.cos(beta), Math.sin(gamma), Math.cos(gamma)];
  const top = [-cb * sa, ca * cb];
  const back = [-(cg * sa * sb + ca * sg), -(sa * sg - ca * cg * sb)];
  return blend(top, back, sb);
}

/** Direction [est, nord] du haut (à plat) ou du dos (redressé) ; `rise` : sinus de l'inclinaison. */
function blend(top: number[], back: number[], rise: number) {
  const k = Math.min(1, Math.max(0, (rise - 0.77) / 0.17)); // 50° à 70° d'inclinaison
  const w = k * k * (3 - 2 * k);
  const unit = ([x, y]: number[]) => { const n = Math.hypot(x, y) || 1; return [x / n, y / n]; };
  const [a, b] = [unit(top), unit(back)];
  return turn(Math.atan2(a[0] * (1 - w) + b[0] * w, a[1] * (1 - w) + b[1] * w) / RAD);
}

export type Vec = [number, number, number];
const cross = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const size = (a: Vec) => Math.hypot(...a);
const unit3 = (a: Vec): Vec => { const n = size(a) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };

/** Cap magnétique d'après le champ mesuré et la verticale (vers le haut), dans le repère du téléphone. */
export function headingFrom(field: Vec, up: Vec): number {
  const u = unit3(up);
  const east = unit3(cross(field, u));
  const north = cross(u, east);
  return blend([east[1], north[1]], [-east[2], -north[2]], u[1]);
}
/** Angle du champ sous l'horizontale (°). */
export const dipOf = (field: Vec, up: Vec) => Math.asin(Math.max(-1, Math.min(1, -dot(unit3(field), unit3(up))))) / RAD;

/**
 * Le champ mesuré est-il bien celui de la Terre à cet endroit ? Un aimant ou une boussole déréglée change sa force ou son
 * inclinaison : dans ce cas, la direction affichée serait fausse.
 */
export const trusted = (field: Vec, up: Vec, normal: { strength: number; dip: number }) =>
  normal.strength === 0 || (Math.abs(size(field) - normal.strength) < normal.strength * 0.25 && Math.abs(dipOf(field, up) - normal.dip) < 12);

/** Part (0 à 1) des orientations déjà parcourues pendant le réglage. */
export function coverage(points: Vec[], strength: number): number {
  if (points.length < 2) return 0;
  const spans = [0, 1, 2].map((i) => { const v = points.map((p) => p[i]); return Math.max(...v) - Math.min(...v); });
  return Math.min(1, points.length / 40, Math.min(...spans) / ((strength || 45) * 1.3));
}

/**
 * Réglage : en tournant le téléphone, le champ terrestre décrit une sphère. Son centre est l'erreur due aux aimants du
 * téléphone ou de la coque. Rend ce centre, ou null si les mesures ne forment pas une vraie sphère de la bonne taille.
 */
export function magnetBias(points: Vec[], strength: number): Vec | null {
  if (points.length < 20) return null;
  const mean = [0, 1, 2].map((i) => points.reduce((s, p) => s + p[i], 0) / points.length) as Vec;
  const m = Array.from({ length: 4 }, () => [0, 0, 0, 0, 0]);
  for (const p of points) {
    const q = p.map((v, i) => v - mean[i]) as Vec;
    const row = [2 * q[0], 2 * q[1], 2 * q[2], 1, dot(q, q)];
    for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) m[i][j] += row[i] * row[j];
  }
  for (let i = 0; i < 4; i++) {
    let best = i;
    for (let r = i + 1; r < 4; r++) if (Math.abs(m[r][i]) > Math.abs(m[best][i])) best = r;
    [m[i], m[best]] = [m[best], m[i]];
    if (Math.abs(m[i][i]) < 1e-6) return null;
    for (let r = 0; r < 4; r++) if (r !== i) { const f = m[r][i] / m[i][i]; for (let j = i; j < 5; j++) m[r][j] -= f * m[i][j]; }
  }
  const [x, y, z] = m.map((row, i) => row[4] / row[i]);
  const center: Vec = [x + mean[0], y + mean[1], z + mean[2]];
  const radii = points.map((p) => size(minus(p, center)));
  const radius = radii.reduce((s, r) => s + r, 0) / radii.length;
  const error = Math.sqrt(radii.reduce((s, r) => s + (r - radius) ** 2, 0) / radii.length);
  if (!(error < radius * 0.12) || (strength > 0 && Math.abs(radius - strength) > strength * 0.3)) return null;
  return center;
}
export const minus = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

/** Avance vers `target` sans trembler ; `tau` : durée du lissage, en ms. */
export const follow = (current: number, target: number, elapsed: number, tau: number) =>
  turn(current + shortest(current, target) * (1 - Math.exp(-elapsed / tau)));

/** Champ magnétique terrestre du lieu : écart avec le nord géographique (°), force (µT) et inclinaison (°) normales. */
export function magnetism(latitude: number, longitude: number) {
  try {
    const { decl, incl, f } = geomagnetism.model(new Date(), { allowOutOfBoundsModel: true }).point([latitude, longitude]);
    return { declination: decl, strength: f / 1000, dip: incl };
  } catch {
    return { declination: 0, strength: 0, dip: 0 };
  }
}
