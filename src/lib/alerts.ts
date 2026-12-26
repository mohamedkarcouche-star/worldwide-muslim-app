import { getSchedule, PRAYERS, type PrayerInput, type PrayerName } from './prayer.ts';

export const ALERT_SOUNDS = ['off', 'beep', 'makkah', 'madinah'] as const;
export type AlertSound = (typeof ALERT_SOUNDS)[number];
export const ALERT_PRAYERS = PRAYERS.filter((p) => p !== 'sunrise');
export interface Alert { prayer: PrayerName; time: Date }

/** Les `count` prochaines prières choisies, dans l'ordre. */
export function upcomingAlerts(input: PrayerInput, now: Date, prayers: readonly PrayerName[], count: number): Alert[] {
  const out: Alert[] = [];
  const wanted = ALERT_PRAYERS.filter((p) => prayers.includes(p));
  if (!wanted.length) return out;
  for (let day = 0; out.length < count; day++) {
    const { today } = getSchedule(input, new Date(now.getTime() + day * 86_400_000));
    for (const prayer of wanted) {
      const time = today[prayer];
      if (time > now && out.length < count && !out.some((a) => a.prayer === prayer && Math.abs(a.time.getTime() - time.getTime()) < 3_600_000)) out.push({ prayer, time });
    }
  }
  return out;
}
