import { useEffect } from 'react';
import { upcomingAlerts } from './alerts';
import * as notifier from './notifier';
import type { PrayerInput } from './prayer';
import { useSettings } from './settings';

/** iOS garde au plus 64 notifications en attente : 60 couvrent 12 jours, renouvelés à chaque ouverture. */
const COUNT = 60;

export function usePrayerAlerts(input: PrayerInput | null, now: Date) {
  const { settings, t } = useSettings();
  const { alerts, lang } = settings;
  const key = input && JSON.stringify([input.latitude.toFixed(2), input.longitude.toFixed(2), input.timeZone, input.method, input.hanafi, input.tuning, now.toDateString()]);
  useEffect(() => {
    if (input) notifier.sync(upcomingAlerts(input, new Date(), alerts, COUNT), (a) => t('alertTime', { p: t(a.prayer) }), t('alerts'));
  }, [key, alerts, lang]);
}
