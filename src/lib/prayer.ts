import {
  CalculationMethod, CalculationParameters, Coordinates, HighLatitudeRule, Madhab,
  PolarCircleResolution, PrayerTimes, Qibla,
} from 'adhan';

export type PrayerName = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
export const PRAYERS: PrayerName[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

const angles = (fajr: number, isha: number) => () => {
  const p = CalculationMethod.Other();
  p.fajrAngle = fajr;
  p.ishaAngle = isha;
  p.adjustments.dhuhr = 1; // le disque entier du soleil a passé le méridien
  return p;
};

export const METHODS = {
  mwl: { label: 'Muslim World League (18° / 17°)', make: CalculationMethod.MuslimWorldLeague },
  france12: { label: 'France – Musulmans de France (12° / 12°)', make: angles(12, 12) },
  france15: { label: 'France (15° / 15°)', make: angles(15, 15) },
  france18: { label: 'France (18° / 18°)', make: angles(18, 18) },
  morocco: { label: 'Maroc / Morocco (19° / 17°)', make: angles(19, 17) },
  algeria: { label: 'Algérie / Algeria (18° / 17°)', make: angles(18, 17) },
  tunisia: { label: 'Tunisie / Tunisia (18° / 18°)', make: angles(18, 18) },
  egypt: { label: 'Egyptian General Authority', make: CalculationMethod.Egyptian },
  makkah: { label: 'Umm al-Qura (Makkah)', make: CalculationMethod.UmmAlQura },
  dubai: { label: 'Dubai', make: CalculationMethod.Dubai },
  qatar: { label: 'Qatar', make: CalculationMethod.Qatar },
  kuwait: { label: 'Kuwait', make: CalculationMethod.Kuwait },
  turkey: { label: 'Türkiye – Diyanet', make: CalculationMethod.Turkey },
  karachi: { label: 'Karachi', make: CalculationMethod.Karachi },
  singapore: { label: 'Singapore / Malaysia / Indonesia', make: CalculationMethod.Singapore },
  tehran: { label: 'Tehran', make: CalculationMethod.Tehran },
  isna: { label: 'ISNA (North America)', make: CalculationMethod.NorthAmerica },
  moonsighting: { label: 'Moonsighting Committee', make: CalculationMethod.MoonsightingCommittee },
} satisfies Record<string, { label: string; make: () => CalculationParameters }>;
export type MethodId = keyof typeof METHODS;

const BY_COUNTRY: Record<string, MethodId> = {
  // France : 15°, le réglage par défaut publié par MAWAQIT (bibliothèque mawaqit-py), que les mosquées peuvent changer.
  FR: 'france15', MA: 'morocco', DZ: 'algeria', TN: 'tunisia', EG: 'egypt', LY: 'egypt', SD: 'egypt',
  SA: 'makkah', YE: 'makkah', AE: 'dubai', QA: 'qatar', KW: 'kuwait', TR: 'turkey', PK: 'karachi',
  IN: 'karachi', BD: 'karachi', AF: 'karachi', SG: 'singapore', MY: 'singapore', ID: 'singapore',
  BN: 'singapore', IR: 'tehran', US: 'isna', CA: 'isna', GB: 'moonsighting',
};
// Hors ligne, l'adresse (donc le pays) est inconnue : le fuseau du téléphone prend le relais.
const BY_ZONE: Record<string, string> = {
  'Europe/Paris': 'FR', 'Africa/Casablanca': 'MA', 'Africa/Algiers': 'DZ', 'Africa/Tunis': 'TN', 'Africa/Cairo': 'EG',
  'Asia/Riyadh': 'SA', 'Asia/Dubai': 'AE', 'Asia/Qatar': 'QA', 'Asia/Kuwait': 'KW', 'Europe/Istanbul': 'TR',
  'Asia/Karachi': 'PK', 'Asia/Kolkata': 'IN', 'Asia/Calcutta': 'IN', 'Asia/Dhaka': 'BD', 'Asia/Kuala_Lumpur': 'MY',
  'Asia/Singapore': 'SG', 'Asia/Jakarta': 'ID', 'Asia/Tehran': 'IR', 'Europe/London': 'GB', 'America/New_York': 'US',
  'America/Chicago': 'US', 'America/Denver': 'US', 'America/Los_Angeles': 'US', 'America/Toronto': 'CA', 'America/Vancouver': 'CA',
};
export function methodForCountry(iso?: string | null, timeZone?: string): MethodId {
  const country = iso || (timeZone && BY_ZONE[timeZone]);
  return (country && BY_COUNTRY[country.toUpperCase()]) || 'mwl';
}

/** Date civile (minuit local du moteur JS) correspondant à `now` dans `timeZone`. */
export function civilDate(now: Date, timeZone?: string, addDays = 0): Date {
  if (!timeZone) return new Date(now.getFullYear(), now.getMonth(), now.getDate() + addDays);
  const parts = new Intl.DateTimeFormat('en-US', { timeZone, year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(now);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return new Date(get('year'), get('month') - 1, get('day') + addDays);
}

function isRamadan(date: Date): boolean {
  try {
    const parts = new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura-nu-latn', { month: 'numeric' }).formatToParts(date);
    return parts.find((p) => p.type === 'month')?.value === '9';
  } catch {
    return false;
  }
}

/** Réglages propres à une mosquée : degrés, école de l'Asr et minutes ajoutées à chaque prière. */
export interface Tuning { fajr: number; isha: number; hanafi: boolean; adjust: Partial<Record<PrayerName, number>> }

export interface PrayerInput {
  latitude: number;
  longitude: number;
  timeZone?: string;
  method: MethodId;
  hanafi: boolean;
  /** Remplace la méthode et l'école. */
  tuning?: Tuning | null;
}

function timesFor(input: PrayerInput, date: Date): Record<PrayerName, Date> {
  const coords = new Coordinates(input.latitude, input.longitude);
  const { tuning } = input;
  const params = tuning ? angles(tuning.fajr, tuning.isha)() : METHODS[input.method].make();
  params.madhab = (tuning ?? input).hanafi ? Madhab.Hanafi : Madhab.Shafi;
  params.highLatitudeRule = HighLatitudeRule.TwilightAngle; // comme MAWAQIT : la nuit est bornée selon l'angle
  params.polarCircleResolution = PolarCircleResolution.AqrabBalad;
  // Umm al-Qura : l'isha est à maghrib + 120 min pendant le ramadan au lieu de + 90.
  if (!tuning && input.method === 'makkah' && isRamadan(date)) params.adjustments.isha = 30;
  if (tuning) for (const p of PRAYERS) params.adjustments[p] += tuning.adjust[p] ?? 0;
  const t = new PrayerTimes(coords, date, params);
  return { fajr: t.fajr, sunrise: t.sunrise, dhuhr: t.dhuhr, asr: t.asr, maghrib: t.maghrib, isha: t.isha };
}

/** Horaires du jour en minutes depuis minuit, à l'heure du lieu. */
export function minutesFor(input: PrayerInput, now: Date): Record<PrayerName, number> {
  const times = timesFor(input, civilDate(now, input.timeZone));
  const format = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: input.timeZone });
  return Object.fromEntries(PRAYERS.map((p) => { const [h, m] = format.format(times[p]).split(':').map(Number); return [p, h * 60 + m]; })) as Record<PrayerName, number>;
}

export function getSchedule(input: PrayerInput, now: Date) {
  const today = timesFor(input, civilDate(now, input.timeZone));
  const upcoming = PRAYERS.find((p) => today[p] > now);
  const next = upcoming
    ? { name: upcoming, time: today[upcoming] }
    : { name: 'fajr' as PrayerName, time: timesFor(input, civilDate(now, input.timeZone, 1)).fajr };
  // Avant fajr, on est encore dans la période de l'isha.
  const passed = [...PRAYERS].reverse().find((p) => today[p] <= now);
  const start = passed ? today[passed] : timesFor(input, civilDate(now, input.timeZone, -1)).isha;
  const progress = Math.min(1, Math.max(0, (now.getTime() - start.getTime()) / (next.time.getTime() - start.getTime())));
  return { today, next, current: passed ?? ('isha' as PrayerName), progress };
}

export const qiblaBearing = (latitude: number, longitude: number) => Qibla(new Coordinates(latitude, longitude));

export const distanceToKaabaKm = (lat: number, lon: number) => distanceKm(lat, lon, 21.4225241, 39.8261818);
export function distanceKm(lat: number, lon: number, la: number, lo: number): number {
  const r = Math.PI / 180;
  const h = Math.sin(((la - lat) * r) / 2) ** 2 + Math.cos(lat * r) * Math.cos(la * r) * Math.sin(((lo - lon) * r) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/** Écart signé (-180..180) entre le cap du téléphone et la qibla. */
export const angleDelta = (target: number, heading: number) => ((((target - heading) % 360) + 540) % 360) - 180;
