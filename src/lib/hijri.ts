/**
 * Calendrier hégirien Oumm al-Qura (calculé, celui de l'Arabie saoudite), 1447 à 1461.
 * Table intégrée : tous les téléphones ne savent pas le calculer. Un jour = nombre de jours depuis le 1er janvier 1970.
 */
export const FIRST_YEAR = 1447;
/** Une année par nombre, un bit par mois, de mouharram à dhou al-hijja : 1 = 30 jours, 0 = 29. */
const LONG_MONTHS = [0xbaa, 0x5b5, 0x2b6, 0xa56, 0xe4d, 0xb25, 0xb52, 0xb6a, 0x5ad, 0x2ae, 0x92f, 0x497, 0x64b, 0x6a5, 0x6ac];
export const LAST_YEAR = FIRST_YEAR + LONG_MONTHS.length - 1;
const EPOCH = Date.UTC(2025, 5, 26) / 86_400_000;

export interface Hijri { year: number; month: number; day: number }
interface Month { year: number; month: number; start: number; length: number }

const MONTHS: Month[] = [];
let start = EPOCH;
LONG_MONTHS.forEach((bits, y) => {
  for (let m = 0; m < 12; m++) {
    const length = 29 + ((bits >> (11 - m)) & 1);
    MONTHS.push({ year: FIRST_YEAR + y, month: m + 1, start, length });
    start += length;
  }
});

export const dayOf = (year: number, month: number, day: number) => Date.UTC(year, month - 1, day) / 86_400_000;
export const today = (now = new Date()) => dayOf(now.getFullYear(), now.getMonth() + 1, now.getDate());
export const dateOf = (day: number) => new Date(day * 86_400_000);
export const hijriMonth = (year: number, month: number) => MONTHS[(year - FIRST_YEAR) * 12 + month - 1];
export function hijriOf(day: number): Hijri | null {
  const m = MONTHS.find((x) => day >= x.start && day < x.start + x.length);
  return m ? { year: m.year, month: m.month, day: day - m.start + 1 } : null;
}

export const FEASTS = {
  newYear: [1, 1], ashura: [1, 10], mawlid: [3, 12], isra: [7, 27], midShaban: [8, 15], ramadan: [9, 1],
  qadr: [9, 27], fitr: [10, 1], arafah: [12, 9], adha: [12, 10],
} as const;
export type FeastId = keyof typeof FEASTS;
export const isEid = (id: FeastId) => id === 'fitr' || id === 'adha';
export const feastOn = (h: Hijri | null): FeastId | null =>
  (h && (Object.keys(FEASTS) as FeastId[]).find((id) => FEASTS[id][0] === h.month && FEASTS[id][1] === h.day)) || null;
/** Jours blancs (13, 14, 15), jeûnes recommandés : ni pendant Ramadan, ni le 13 dhou al-hijja où l'on ne jeûne pas. */
export const isWhiteDay = (h: Hijri | null) => !!h && h.day >= 13 && h.day <= 15 && h.month !== 9 && !(h.month === 12 && h.day === 13);

export function feastsBetween(from: number, to: number) {
  const list: { id: FeastId; day: number }[] = [];
  for (let day = from; day < to; day++) { const id = feastOn(hijriOf(day)); if (id) list.push({ id, day }); }
  return list;
}

export type Year = { kind: 'gregorian' | 'hijri'; year: number };
/** Les douze mois d'une année, civile ou hégirienne. */
export const monthsOf = ({ kind, year }: Year) => Array.from({ length: 12 }, (_, i) => {
  if (kind === 'hijri') { const m = hijriMonth(year, i + 1); return { start: m.start, length: m.length }; }
  const first = dayOf(year, i + 1, 1);
  return { start: first, length: dayOf(year, i + 2, 1) - first };
});
/** Années proposées : la civile et l'hégirienne à venir (ou en cours si elles viennent de commencer), et les suivantes. */
export function yearsFrom(now: number): Year[] {
  const g = dateOf(now), h = hijriOf(now);
  const civil = Math.min(g.getUTCFullYear() + (g.getUTCMonth() >= 9 ? 1 : 0), LAST_YEAR + 578);
  const lunar = h ? Math.min(h.year + (h.month >= 7 ? 1 : 0), LAST_YEAR) : LAST_YEAR;
  return ([['gregorian', civil], ['hijri', lunar], ['gregorian', civil + 1], ['hijri', lunar + 1]] as const)
    .filter(([kind, year]) => (kind === 'hijri' ? year <= LAST_YEAR : year <= LAST_YEAR + 578)).map(([kind, year]) => ({ kind, year }));
}
