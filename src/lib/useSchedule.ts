import { useEffect, useState } from 'react';
import { getSchedule, methodForCountry } from './prayer';
import { useSettings } from './settings';
import { usePlace } from './usePlace';

/** Position, horaires et mise en forme de l'heure : commun à l'accueil, au partage et au grand écran. */
export function useSchedule() {
  const { settings } = useSettings();
  const where = usePlace(settings.city);
  const { place } = where;
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const method = settings.method === 'auto'
    ? methodForCountry(place?.country, place?.timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone) : settings.method;
  const input = place && { latitude: place.latitude, longitude: place.longitude, timeZone: place.timeZone, hanafi: settings.hanafi, method, tuning: settings.mosque };
  const schedule = input && getSchedule(input, now);
  const time = (d: Date) => d.toLocaleTimeString(settings.lang, { hour: '2-digit', minute: '2-digit', hourCycle: settings.lang === 'ar' ? 'h23' : undefined, timeZone: place?.timeZone });
  const date = (d: Date) => d.toLocaleDateString(settings.lang === 'ar' ? 'ar-u-ca-gregory' : settings.lang, { weekday: 'long', day: 'numeric', month: 'long', timeZone: place?.timeZone });
  const left = schedule ? Math.max(0, Math.floor((schedule.next.time.getTime() - now.getTime()) / 1000)) : 0;
  const pad = (n: number) => String(n).padStart(2, '0');
  const countdown = `${Math.floor(left / 3600)}:${pad(Math.floor(left / 60) % 60)}:${pad(left % 60)}`;
  return { ...where, now, method, input, schedule, time, date, countdown };
}
