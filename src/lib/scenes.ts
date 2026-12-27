import type { CapitalId } from '../ui/cities/capitals';

export type DrawnScene = 'algiers' | 'madinah' | CapitalId;
/** custom : création de l'utilisateur · daily : une ville différente chaque jour. */
export type SceneId = DrawnScene | 'custom' | 'daily';

/** Ordre de la galerie, et de la ville du jour. */
export const SCENES: DrawnScene[] = [
  'algiers', 'madinah', 'quds', 'istanbul', 'cairo', 'rabat', 'tunis', 'paris', 'abuDhabi', 'riyadh', 'doha', 'damascus', 'london', 'kualaLumpur', 'jakarta',
  'baghdad', 'islamabad', 'dakar', 'bamako', 'abuja', 'kuwait', 'muscat', 'amman', 'ankara', 'tehran', 'delhi', 'dhaka', 'bandar', 'sarajevo', 'rome', 'berlin', 'brussels', 'washington',
];
export function sceneOfDay(minute: number): DrawnScene {
  const d = new Date(minute * 60_000);
  return SCENES[Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000) % SCENES.length];
}
/** Un réglage inconnu (ville retirée, données abîmées) revient au décor d'origine. */
export const knownScene = (scene: unknown): SceneId =>
  scene === 'custom' || scene === 'daily' || SCENES.includes(scene as DrawnScene) ? (scene as SceneId) : 'algiers';
