import * as Location from 'expo-location';
import { useEffect, useState } from 'react';

export interface Heading { degrees: number; accuracy: number }
export interface Compass {
  heading: Heading | null;
  /** Présent seulement si le navigateur attend un toucher pour autoriser la boussole. */
  request: (() => void) | null;
  denied: boolean;
}

/** Cap du téléphone par rapport au nord géographique (null si pas de boussole). */
export function useHeading(enabled: boolean, _latitude: number, _longitude: number): Compass {
  const [heading, setHeading] = useState<Heading | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let sub: Location.LocationSubscription | undefined;
    let cancelled = false;
    Location.watchHeadingAsync((h) => {
      const degrees = h.trueHeading >= 0 ? h.trueHeading : h.magHeading;
      if (degrees >= 0) setHeading({ degrees, accuracy: h.accuracy });
    }).then((s) => (cancelled ? s.remove() : (sub = s))).catch(() => {});
    return () => { cancelled = true; sub?.remove(); setHeading(null); };
  }, [enabled]);
  return { heading, request: null, denied: false };
}
