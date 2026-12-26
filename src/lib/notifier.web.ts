import { ring, unlock } from './adhan';
import type { Alert, AlertSound } from './alerts';

/** Un site web ne peut pas programmer d'alerte : il sonne seulement tant qu'il est ouvert à l'écran. */
export const RINGS_WHEN_CLOSED = false;
export const askPermission = async () => true;

let timer: ReturnType<typeof setInterval> | undefined;
const LATE = 60_000; // page endormie : au-delà d'une minute, on ne sonne plus
export function sync(alerts: Alert[], sound: AlertSound, _title: (a: Alert) => string, _channel: string) {
  clearInterval(timer);
  document.removeEventListener('click', unlock);
  if (sound === 'off' || !alerts.length) return;
  document.addEventListener('click', unlock, { once: true });
  let i = 0;
  timer = setInterval(() => {
    const now = Date.now();
    while (i < alerts.length && alerts[i].time.getTime() <= now) {
      const a = alerts[i++];
      if (now - a.time.getTime() < LATE) ring(sound, a.prayer);
    }
  }, 1000);
}
export const test = (sound: AlertSound, _title: string, _channel: string) => ring(sound, null);
