import * as Location from 'expo-location';
import { useEffect } from 'react';
import { magnetism, turn } from './heading';
import { useSmoothHeading } from './useSmoothHeading';

export interface Heading { degrees: number; accuracy: number }
export interface Compass {
  heading: Heading | null;
  /** Le téléphone ne donne aucune mesure. */
  missing: boolean;
  /** Présent seulement si le navigateur attend un toucher pour autoriser la boussole. */
  request: (() => void) | null;
  denied: boolean;
}

/** iPhone : cap déjà stabilisé par le téléphone, par rapport au nord géographique. */
export function useHeading(enabled: boolean, latitude: number, longitude: number): Compass {
  const { heading, missing, push } = useSmoothHeading(enabled, 100);
  useEffect(() => {
    if (!enabled) return;
    const { declination } = magnetism(latitude, longitude);
    let sub: Location.LocationSubscription | undefined;
    let cancelled = false;
    Location.watchHeadingAsync((h) => { if (h.magHeading >= 0) push(turn(h.magHeading + declination), h.accuracy); })
      .then((s) => (cancelled ? s.remove() : (sub = s))).catch(() => {});
    return () => { cancelled = true; sub?.remove(); };
  }, [enabled, latitude, longitude, push]);
  return { heading, missing, request: null, denied: false };
}
