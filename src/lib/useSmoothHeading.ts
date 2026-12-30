import { useCallback, useEffect, useRef, useState } from 'react';
import { follow, shortest } from './heading';
import type { Heading } from './useHeading';

const TICK = 50;
/** Lisse les mesures d'un capteur. `missing` : toujours aucune mesure après 3 secondes. */
export function useSmoothHeading(enabled: boolean, tau: number) {
  const [heading, setHeading] = useState<Heading | null>(null);
  const [missing, setMissing] = useState(false);
  const target = useRef<Heading | null>(null);

  useEffect(() => {
    if (!enabled) return;
    let shown: Heading | null = null;
    let last = Date.now();
    const started = last;
    const id = setInterval(() => {
      const now = Date.now();
      const goal = target.current;
      if (!goal) { if (now - started > 3000) setMissing(true); return; }
      const degrees = shown ? follow(shown.degrees, goal.degrees, now - last, tau) : goal.degrees;
      last = now;
      const next = { degrees, accuracy: goal.accuracy };
      shown = next;
      setMissing(false);
      setHeading((h) => (h && h.accuracy === next.accuracy && Math.abs(shortest(h.degrees, degrees)) < 0.4 ? h : next));
    }, TICK);
    return () => { clearInterval(id); target.current = null; setHeading(null); setMissing(false); };
  }, [enabled, tau]);

  const push = useCallback((degrees: number, accuracy: number) => { if (Number.isFinite(degrees)) target.current = { degrees, accuracy }; }, []);
  return { heading, missing, push };
}
