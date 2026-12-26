export const DHIKR = {
  subhanallah: { ar: 'سُبْحَانَ ٱللَّهِ', latin: 'SubhanAllah' },
  alhamdulillah: { ar: 'ٱلْحَمْدُ لِلَّهِ', latin: 'Alhamdulillah' },
  allahuakbar: { ar: 'ٱللَّهُ أَكْبَرُ', latin: 'Allahu Akbar' },
  tahlil: { ar: 'لَا إِلَٰهَ إِلَّا ٱللَّهُ', latin: 'La ilaha illa Allah' },
  istighfar: { ar: 'أَسْتَغْفِرُ ٱللَّهَ', latin: 'Astaghfirullah' },
} as const;
export type DhikrId = keyof typeof DHIKR;
export type TasbeehMode = 'prayer' | DhikrId;
export const GOALS = [33, 100, 0] as const; // 0 = libre
export type Goal = (typeof GOALS)[number];
export interface Tasbeeh { mode: TasbeehMode; goal: Goal; count: number; rounds: number }
export const START: Tasbeeh = { mode: 'prayer', goal: 33, count: 0, rounds: 0 };

/** Après la prière : 33, 33 puis 34 (Sahih Muslim 596). */
const AFTER_PRAYER: [DhikrId, number][] = [['subhanallah', 33], ['alhamdulillah', 33], ['allahuakbar', 34]];
export const total = (t: Tasbeeh) => (t.mode === 'prayer' ? 100 : t.goal);

/** Formule en cours, et avancement dans son étape. */
export function current(t: Tasbeeh): { dhikr: DhikrId; done: number; of: number } {
  if (t.mode !== 'prayer') return { dhikr: t.mode, done: t.count, of: t.goal };
  let done = t.count;
  for (const [dhikr, of] of AFTER_PRAYER) {
    if (done < of || dhikr === 'allahuakbar') return { dhikr, done, of };
    done -= of;
  }
  throw new Error('inatteignable');
}
export const isComplete = (t: Tasbeeh) => total(t) > 0 && t.count >= total(t);
/** Un grain de plus ; une série terminée repart de 1. */
export function tap(t: Tasbeeh): Tasbeeh {
  const next = { ...t, count: isComplete(t) ? 1 : t.count + 1 };
  return isComplete(next) ? { ...next, rounds: t.rounds + 1 } : next;
}
export function undo(t: Tasbeeh): Tasbeeh {
  return t.count === 0 ? t : { ...t, count: t.count - 1, rounds: isComplete(t) ? t.rounds - 1 : t.rounds };
}
