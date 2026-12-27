import { getSchedule, PRAYERS, type PrayerInput, type PrayerName } from './prayer.ts';

export const ALERT_SOUNDS = ['off', 'beep', 'makkah', 'madinah'] as const;
export type AlertSound = (typeof ALERT_SOUNDS)[number];
export const ALERT_PRAYERS = PRAYERS.filter((p) => p !== 'sunrise');
export type AlertSounds = Partial<Record<PrayerName, AlertSound>>;
export interface Alert { prayer: PrayerName; time: Date; sound: Exclude<AlertSound, 'off'> }

/** Anciens réglages (un seul son pour toutes les prières) vers un son par prière. */
export function migrateAlerts(old: { alerts?: AlertSounds; alertSound?: AlertSound; alertPrayers?: PrayerName[] }): AlertSounds {
  if (old.alerts) return old.alerts;
  const sound = old.alertSound ?? 'off';
  return sound === 'off' ? {} : Object.fromEntries((old.alertPrayers ?? ALERT_PRAYERS).map((p) => [p, sound]));
}

/** Les `count` prochaines alertes, dans l'ordre. */
export function upcomingAlerts(input: PrayerInput, now: Date, sounds: AlertSounds, count: number): Alert[] {
  const out: Alert[] = [];
  const wanted = ALERT_PRAYERS.filter((p) => (sounds[p] ?? 'off') !== 'off');
  if (!wanted.length) return out;
  for (let day = 0; out.length < count; day++) {
    const { today } = getSchedule(input, new Date(now.getTime() + day * 86_400_000));
    for (const prayer of wanted) {
      const time = today[prayer];
      if (time > now && out.length < count && !out.some((a) => a.prayer === prayer && Math.abs(a.time.getTime() - time.getTime()) < 3_600_000)) out.push({ prayer, time, sound: sounds[prayer] as Alert['sound'] });
    }
  }
  return out;
}
