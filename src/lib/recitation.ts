import { useSyncExternalStore } from 'react';
import { createEngine } from './audioEngine';
import { SURAHS } from './quran';
import { afterTrack, firstTrack, RECITERS, trackUrl, type ReciterId } from './reciters';

export interface Recitation {
  status: 'idle' | 'loading' | 'playing' | 'paused' | 'error';
  surah: number;
  /** 0 = basmala d'ouverture */
  verse: number;
  reciter: ReciterId;
  /** Numéro de l'écoute en cours du verset, à partir de 1. */
  pass: number;
}
let repeat = 1;
export const setRepeat = (n: number) => { repeat = n; };
let state: Recitation = { status: 'idle', surah: 0, verse: 0, reciter: 'sudais', pass: 1 };
const listeners = new Set<() => void>();
const set = (patch: Partial<Recitation>) => {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
};

const engine = createEngine((e) => {
  if (state.status === 'idle') return;
  if (e === 'playing' && state.status === 'loading') set({ status: 'playing' });
  else if (e === 'playing' && state.status === 'paused') set({ status: 'playing' });
  else if (e === 'paused' && state.status !== 'error') set({ status: 'paused' });
  else if (e === 'error') set({ status: 'error' });
  else if (e === 'ended') {
    const next = afterTrack(state.verse, state.pass, repeat);
    if (hasTrack(state.surah, next.verse)) play(state.reciter, state.surah, next.verse, next.pass);
    else stop();
  }
});

const hasTrack = (surah: number, verse: number) => verse >= firstTrack(surah) && verse <= SURAHS[surah - 1].count;

export function play(reciter: ReciterId, surah: number, verse = firstTrack(surah), pass = 1) {
  set({ status: 'loading', reciter, surah, verse, pass });
  engine.load(trackUrl(reciter, surah, verse), { title: `${SURAHS[surah - 1].latin}${verse ? ` · ${verse}` : ''}`, artist: RECITERS[reciter].name },
    hasTrack(surah, verse + 1) ? trackUrl(reciter, surah, verse + 1) : null);
}
export function skip(by: 1 | -1) {
  const verse = state.verse + by;
  if (hasTrack(state.surah, verse)) play(state.reciter, state.surah, verse);
  else if (by > 0) stop();
}
export function toggle() {
  if (state.status === 'error') play(state.reciter, state.surah, state.verse);
  else if (state.status === 'paused') { set({ status: 'loading' }); engine.resume(); }
  else { set({ status: 'paused' }); engine.pause(); }
}
export function pauseRecitation() {
  if (state.status === 'playing' || state.status === 'loading') toggle();
}
export function stop() {
  set({ status: 'idle' });
  engine.stop();
}
/** Change de voix sans perdre le verset en cours. */
export function changeReciter(reciter: ReciterId) {
  if (state.status !== 'idle' && state.reciter !== reciter) play(reciter, state.surah, state.verse);
}
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export const useRecitation = () => useSyncExternalStore(subscribe, () => state, () => state);
