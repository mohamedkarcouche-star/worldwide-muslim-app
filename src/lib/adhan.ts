import { useSyncExternalStore } from 'react';
import type { AlertSound } from './alerts';
import { createEngine } from './audioEngine';
import type { PrayerName } from './prayer';
import { pauseRecitation } from './recitation';

/** Enregistrements sous licence CC BY 3.0 : voir README. */
const FILES = {
  beep: require('../../assets/sounds/prayer_beep.wav') as number,
  makkah: require('../../assets/sounds/adhan_makkah.mp3') as number,
  madinah: require('../../assets/sounds/adhan_madinah.mp3') as number,
};
interface Ringing { status: 'idle' | 'loading' | 'playing' | 'blocked'; prayer: PrayerName | null; sound: AlertSound }
let state: Ringing = { status: 'idle', prayer: null, sound: 'off' };
const listeners = new Set<() => void>();
const set = (patch: Partial<Ringing>) => { state = { ...state, ...patch }; listeners.forEach((l) => l()); };

const engine = createEngine((e) => {
  if (state.status === 'idle') return;
  if (e === 'playing') set({ status: 'playing' });
  // Un bip est bref : le rappel reste affiché. L'adhan terminé, il s'efface.
  else if (e === 'ended') set({ status: state.sound === 'beep' && state.prayer ? 'blocked' : 'idle' });
  else set({ status: 'blocked' });
});

export function ring(sound: AlertSound, prayer: PrayerName | null) {
  if (sound === 'off') return;
  pauseRecitation();
  set({ status: 'loading', sound, prayer });
  engine.load(FILES[sound], { title: 'Adhan', artist: 'Worldwide Muslim App' }, null);
}
export const ringAgain = () => ring(state.sound, state.prayer);
export function stopRinging() { set({ status: 'idle' }); engine.stop(); }
/** À appeler lors d'un toucher : autorise le navigateur à jouer l'adhan plus tard. */
export const unlock = () => { if (state.status === 'idle') engine.unlock(); };

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export const useRinging = () => useSyncExternalStore(subscribe, () => state, () => state);
