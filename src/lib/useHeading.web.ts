import geomagnetism from 'geomagnetism';
import { useEffect, useState } from 'react';
import type { Compass, Heading } from './useHeading';

interface OrientationEvent extends Event { alpha: number | null; absolute?: boolean; webkitCompassHeading?: number; webkitCompassAccuracy?: number }
const Orientation = () => (typeof window === 'undefined' ? undefined
  : (window as unknown as { DeviceOrientationEvent?: { requestPermission?: () => Promise<string> } }).DeviceOrientationEvent);

/** Boussole du navigateur. Safari (iPhone) exige une autorisation demandée après un toucher. */
export function useHeading(enabled: boolean, latitude: number, longitude: number): Compass {
  const [heading, setHeading] = useState<Heading | null>(null);
  const [allowed, setAllowed] = useState(() => !Orientation()?.requestPermission);
  const [denied, setDenied] = useState(false);

  useEffect(() => {
    if (!enabled || !allowed) return;
    // Le navigateur donne le nord magnétique ; la qibla se calcule depuis le nord géographique.
    let declination = 0;
    try { declination = geomagnetism.model(new Date(), { allowOutOfBoundsModel: true }).point([latitude, longitude]).decl; } catch { /* écart négligé */ }
    const onChange = (raw: Event) => {
      const e = raw as OrientationEvent;
      const ios = typeof e.webkitCompassHeading === 'number';
      if (!ios && (e.alpha === null || !(e.absolute || e.type === 'deviceorientationabsolute'))) return;
      const magnetic = ios ? e.webkitCompassHeading! : 360 - e.alpha!;
      const degrees = Math.round((magnetic + declination + (window.screen.orientation?.angle ?? 0) + 720) % 360);
      const spread = e.webkitCompassAccuracy ?? 0;
      const accuracy = spread < 0 || spread > 25 ? 1 : 3;
      setHeading((h) => (h?.degrees === degrees && h.accuracy === accuracy ? h : { degrees, accuracy }));
    };
    const events = ['deviceorientationabsolute', 'deviceorientation'];
    events.forEach((name) => window.addEventListener(name, onChange));
    return () => { events.forEach((name) => window.removeEventListener(name, onChange)); setHeading(null); };
  }, [enabled, allowed, latitude, longitude]);

  const request = async () => {
    try {
      const ok = (await Orientation()!.requestPermission!()) === 'granted';
      setAllowed(ok);
      setDenied(!ok);
    } catch {
      setDenied(true);
    }
  };
  return { heading, request: allowed ? null : request, denied };
}
