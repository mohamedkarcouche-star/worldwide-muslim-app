import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import type { Alert, AlertSound } from './alerts';

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
});

/** Vrai si l'application peut sonner même fermée. */
export const RINGS_WHEN_CLOSED = true;
type Audible = Exclude<AlertSound, 'off'>;
// iOS limite les sons de notification à 30 s : extrait coupé sur une pause. Android joue l'adhan entier.
const IOS: Record<Audible, string> = { beep: 'prayer_beep.wav', makkah: 'adhan_makkah_short.wav', madinah: 'adhan_madinah_short.wav' };
const ANDROID: Record<Audible, string> = { beep: 'prayer_beep.wav', makkah: 'adhan_makkah.mp3', madinah: 'adhan_madinah.mp3' };

export async function askPermission(): Promise<boolean> {
  const { granted } = await Notifications.requestPermissionsAsync();
  return granted;
}

const channel = (sound: Audible) => `prayer-${sound}`;
async function schedule(sound: Audible, date: Date, title: string, channelName: string) {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(channel(sound), {
      name: channelName, importance: Notifications.AndroidImportance.MAX, sound: ANDROID[sound], vibrationPattern: [0, 400, 200, 400],
      audioAttributes: { usage: Notifications.AndroidAudioUsage.NOTIFICATION, contentType: Notifications.AndroidAudioContentType.SONIFICATION },
    });
  }
  await Notifications.scheduleNotificationAsync({
    content: { title, sound: Platform.OS === 'ios' ? IOS[sound] : ANDROID[sound], priority: 'max' },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date, channelId: channel(sound), delivery: 'alarmClock' },
  });
}

let run = 0;
let queue: Promise<void> = Promise.resolve();
/** Remplace toutes les alertes programmées. */
export function sync(alerts: Alert[], sound: AlertSound, title: (a: Alert) => string, channelName: string) {
  const id = ++run;
  queue = queue.then(async () => {
    if (id !== run) return;
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (sound === 'off') return;
    for (const a of alerts) {
      if (id !== run) return;
      await schedule(sound, a.time, title(a), channelName);
    }
  }).catch((e) => console.warn('Alertes de prière', e));
}
/** Essai : notification dans 5 secondes, le temps de verrouiller le téléphone. */
export function test(sound: AlertSound, title: string, channelName: string) {
  if (sound !== 'off') schedule(sound, new Date(Date.now() + 5000), title, channelName).catch((e) => console.warn('Essai', e));
}
