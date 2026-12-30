import { useEffect, useState } from 'react';
import { headingOf, magnetism, turn } from './heading';
import type { Compass } from './useHeading';
import { useSmoothHeading } from './useSmoothHeading';

interface OrientationEvent extends Event { alpha: number | null; beta: number | null; gamma: number | null; absolute?: boolean; webkitCompassHeading?: number; webkitCompassAccuracy?: number }
const Orientation = () => (typeof window === 'undefined' ? undefined
  : (window as unknown as { DeviceOrientationEvent?: { requestPermission?: () => Promise<string> } }).DeviceOrientationEvent);
const RAD = Math.PI / 180;

/** Boussole du navigateur. Safari (iPhone) exige une autorisation demandée après un toucher. */
export function useHeading(enabled: boolean, latitude: number, longitude: number): Compass {
  const [allowed, setAllowed] = useState(() => !Orientation()?.requestPermission);
  const [denied, setDenied] = useState(false);
  const { heading, missing, push } = useSmoothHeading(enabled && allowed, 90);

  // Autorisation déjà donnée : Safari le confirme sans rien afficher. Sinon il refuse, et le bouton reste.
  useEffect(() => {
    if (!allowed) Orientation()?.requestPermission?.().then((answer) => { if (answer === 'granted') setAllowed(true); }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!enabled || !allowed) return;
    // Le navigateur donne le nord magnétique ; la qibla se calcule depuis le nord géographique.
    const { declination } = magnetism(latitude, longitude);
    const onChange = (raw: Event) => {
      const e = raw as OrientationEvent;
      const ios = typeof e.webkitCompassHeading === 'number';
      if (!ios && (e.alpha === null || !(e.absolute || e.type === 'deviceorientationabsolute'))) return;
      const magnetic = ios ? e.webkitCompassHeading! : headingOf(e.alpha! * RAD, (e.beta ?? 0) * RAD, (e.gamma ?? 0) * RAD);
      const spread = e.webkitCompassAccuracy ?? 0;
      push(turn(magnetic + declination + (window.screen.orientation?.angle ?? 0)), spread < 0 || spread > 25 ? 1 : 3);
    };
    const events = ['deviceorientationabsolute', 'deviceorientation'];
    events.forEach((name) => window.addEventListener(name, onChange));
    return () => events.forEach((name) => window.removeEventListener(name, onChange));
  }, [enabled, allowed, latitude, longitude, push]);

  const request = async () => {
    try {
      const ok = (await Orientation()!.requestPermission!()) === 'granted';
      setAllowed(ok);
      setDenied(!ok);
    } catch {
      setDenied(true);
    }
  };
  return { heading, missing, request: allowed ? null : request, denied };
}
