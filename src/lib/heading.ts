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
  const k = Math.min(1, Math.max(0, (sb - 0.77) / 0.17)); // 50° à 70° d'inclinaison
  const w = k * k * (3 - 2 * k);
  const unit = ([x, y]: number[]) => { const n = Math.hypot(x, y) || 1; return [x / n, y / n]; };
  const [a, b] = [unit(top), unit(back)];
  return turn(Math.atan2(a[0] * (1 - w) + b[0] * w, a[1] * (1 - w) + b[1] * w) / RAD);
}

/** Avance vers `target` sans trembler ; `tau` : durée du lissage, en ms. */
export const follow = (current: number, target: number, elapsed: number, tau: number) =>
  turn(current + shortest(current, target) * (1 - Math.exp(-elapsed / tau)));

/** Champ magnétique terrestre du lieu : écart avec le nord géographique (°) et force normale (µT). */
export function magnetism(latitude: number, longitude: number) {
  try {
    const { decl, f } = geomagnetism.model(new Date(), { allowOutOfBoundsModel: true }).point([latitude, longitude]);
    return { declination: decl, strength: f / 1000 };
  } catch {
    return { declination: 0, strength: 0 };
  }
}
/** Un champ bien plus fort ou plus faible que celui de la Terre trahit du métal, un aimant ou une boussole à recalibrer. */
export const disturbed = (measured: number, normal: number) => normal > 0 && Math.abs(measured - normal) > normal * 0.4;
