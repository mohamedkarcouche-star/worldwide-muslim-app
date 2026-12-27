import type { PrayerName } from './prayer.ts';

type Times = Record<PrayerName, Date>;
const KEYS = ['zenith', 'middle', 'horizon', 'lit', 'shade', 'hill', 'casbah', 'sea', 'deep'] as const;
export type SkyColors = Record<(typeof KEYS)[number], string>;
export interface Scene {
  body: 'sun' | 'moon';
  /** 0 = lever à gauche, 0,5 = au plus haut, 1 = coucher à droite. */
  progress: number;
  colors: SkyColors;
  /** Fenêtres et lanternes allumées, de 0 à 1. */
  lights: number;
  stars: number;
  /** Éclats sur la mosquée : forts le matin et le soir, absents en pleine journée. */
  sparkle: number;
}

// zénith, milieu, horizon, façade au soleil, façade à l'ombre, colline, casbah, mer, mer profonde, lumières, étoiles, éclats
const MOODS = {
  night: ['#0B0A2A', '#1B1650', '#3A2C7A', '#8D86C9', '#4B4488', '#1A1546', '#2C2563', '#28256E', '#0B0928', 1, 1, 0.45],
  dawn: ['#232463', '#6B4A8E', '#F0A08A', '#C9A9C4', '#6F5A8F', '#3A2F66', '#5E4B85', '#5A5096', '#1A1746', 0.8, 0.45, 1],
  sunrise: ['#3F5C9E', '#E29A8C', '#FFD18A', '#FFE3C2', '#B98A93', '#6C5A86', '#A88AA0', '#6680B4', '#1E2C57', 0.25, 0, 1],
  morning: ['#2F86C4', '#86C3E0', '#FCE7C0', '#FFF8EA', '#C3BFCB', '#6E8FA6', '#D3D3D6', '#2E9DBD', '#0B4A6B', 0, 0, 0],
  noon: ['#1674BC', '#5FB4DE', '#D4EFF0', '#FFFDF6', '#CBD3DA', '#6F9C9F', '#E3E6E4', '#1BA0BF', '#084A6A', 0, 0, 0],
  asr: ['#2C79AE', '#9CC3CC', '#FBD99A', '#FFF0CF', '#C2AE9F', '#86908A', '#DCCBB0', '#3C97B0', '#0E3A55', 0, 0, 0],
  gold: ['#4A5A96', '#E8A56A', '#FFC766', '#FFDFA3', '#A9796C', '#87656E', '#C99A7E', '#8A7698', '#1F2750', 0.2, 0, 0.9],
  sunset: ['#3B2A6E', '#C2506B', '#FF9A4A', '#FFB98A', '#7A4A74', '#51356A', '#8A557C', '#8A4A80', '#1C1442', 0.6, 0.15, 1],
  dusk: ['#17124A', '#55307C', '#C0597A', '#B190C4', '#574480', '#271C55', '#46346F', '#40307C', '#100C33', 1, 0.8, 1],
} as const;
type Mood = keyof typeof MOODS;

const DAY = 86_400_000;
const between = (a: number, b: number, k: number) => a + (b - a) * k;
const part = (x: number, a: number, b: number) => Math.min(1, Math.max(0, (x - a) / (b - a || 1)));
export function mix(a: string, b: string, k: number) {
  const channel = (i: number) => Math.round(between(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), k));
  return `#${[1, 3, 5].map((i) => channel(i).toString(16).padStart(2, '0')).join('')}`;
}

/** Position du soleil ou de la lune, et lumière du moment, d'après les horaires du jour. */
export function sceneAt(now: Date, today: Times): Scene {
  const x = now.getTime();
  const [fajr, sunrise, dhuhr, asr, maghrib, isha] = (['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'] as const).map((p) => today[p].getTime());
  const day = x >= sunrise && x < maghrib;
  const progress = day
    ? (x < dhuhr ? part(x, sunrise, dhuhr) / 2 : 0.5 + part(x, dhuhr, maghrib) / 2)
    : x < sunrise ? part(x, maghrib - DAY, sunrise) : part(x, maghrib, sunrise + DAY);

  const marks: [number, Mood][] = [
    [isha - DAY, 'night'], [fajr, 'night'], [between(fajr, sunrise, 0.6), 'dawn'], [sunrise, 'sunrise'], [between(sunrise, dhuhr, 0.35), 'morning'],
    [dhuhr, 'noon'], [asr, 'asr'], [between(asr, maghrib, 0.7), 'gold'], [maghrib, 'sunset'], [between(maghrib, isha, 0.5), 'dusk'], [isha, 'night'], [fajr + DAY, 'night'],
  ];
  let i = marks.findIndex(([time], n) => n > 0 && x < time);
  if (i < 0) i = marks.length - 1;
  const [from, to] = [MOODS[marks[i - 1][1]], MOODS[marks[i][1]]];
  const k = part(x, marks[i - 1][0], marks[i][0]);
  return {
    body: day ? 'sun' : 'moon', progress,
    colors: Object.fromEntries(KEYS.map((key, n) => [key, mix(from[n] as string, to[n] as string, k)])) as SkyColors,
    lights: between(from[9], to[9], k), stars: between(from[10], to[10], k), sparkle: between(from[11], to[11], k),
  };
}

/** Horaires approximatifs, en attendant la position. */
export function roughTimes(now: Date): Times {
  const at = (h: number, m: number) => new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m);
  return { fajr: at(5, 45), sunrise: at(7, 15), dhuhr: at(13, 0), asr: at(16, 15), maghrib: at(18, 45), isha: at(20, 10) };
}
