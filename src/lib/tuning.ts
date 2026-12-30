import { minutesFor, type PrayerInput, type PrayerName, type Tuning } from './prayer.ts';

/** Angles courants, du plus répandu au moins répandu : à écart égal, le premier l'emporte. */
const ANGLES = [15, 12, 18, 17, 16, 14, 13, 19, 19.5, 20, 18.5, 17.5];
/** Au-delà, ce n'est plus un réglage de mosquée mais une erreur de saisie (ou une autre ville). */
const LIMIT = 45;
export type Clock = Record<PrayerName, number>;

const gap = (wanted: number, found: number) => ((wanted - found + 720 + 1440) % 1440) - 720;

/** « 6:42 », « 06h42 », « 0642 » → minutes depuis minuit ; null si ce n'est pas une heure. */
export function parseClock(text: string): number | null {
  const m = /^\s*(\d{1,2})\s*[:hH.\s]?\s*(\d{2})\s*$/.exec(text);
  return m && +m[1] < 24 && +m[2] < 60 ? +m[1] * 60 + +m[2] : null;
}

/** Retrouve les réglages d'une mosquée (degrés, minutes ajoutées, Asr) d'après ses horaires d'un jour. */
export function tuningFrom(input: PrayerInput, now: Date, wanted: Clock): { tuning: Tuning } | { wrong: PrayerName[] } {
  const at = (fajr: number, isha: number, hanafi: boolean) => minutesFor({ ...input, tuning: { fajr, isha, hanafi, adjust: {} } }, now);
  const closest = (p: 'fajr' | 'isha') => ANGLES.map((angle) => ({ angle, off: gap(wanted[p], at(angle, angle, false)[p]) }))
    .reduce((a, b) => (Math.abs(b.off) < Math.abs(a.off) ? b : a));
  const fajr = closest('fajr'), isha = closest('isha');
  const [shafi, hanafi] = [false, true].map((h) => gap(wanted.asr, at(15, 15, h).asr));
  const isHanafi = Math.abs(hanafi) < Math.abs(shafi);
  const base = at(15, 15, isHanafi);
  const adjust: Record<PrayerName, number> = {
    fajr: fajr.off, sunrise: gap(wanted.sunrise, base.sunrise), dhuhr: gap(wanted.dhuhr, base.dhuhr),
    asr: isHanafi ? hanafi : shafi, maghrib: gap(wanted.maghrib, base.maghrib), isha: isha.off,
  };
  const wrong = (Object.keys(adjust) as PrayerName[]).filter((p) => Math.abs(adjust[p]) > LIMIT);
  return wrong.length ? { wrong } : { tuning: { fajr: fajr.angle, isha: isha.angle, hanafi: isHanafi, adjust } };
}
