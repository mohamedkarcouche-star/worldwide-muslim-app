import * as Location from 'expo-location';
import { DeviceMotion, Magnetometer } from 'expo-sensors';
import { useEffect, useState } from 'react';
import { disturbed, headingOf, magnetism, turn } from './heading';
import type { Compass } from './useHeading';
import { useSmoothHeading } from './useSmoothHeading';

/**
 * Android : capteur combiné (aimant + gyroscope + accéléromètre), stable même téléphone penché.
 * Les téléphones qui ne l'ont pas utilisent la boussole simple, davantage lissée.
 */
export function useHeading(enabled: boolean, latitude: number, longitude: number): Compass {
  const [basic, setBasic] = useState(false);
  const { heading, missing, push } = useSmoothHeading(enabled, basic ? 350 : 110);

  useEffect(() => {
    if (!enabled) return;
    const { declination, strength } = magnetism(latitude, longitude);
    let gone = false;
    let noisy = false;
    const subs: { remove: () => void }[] = [];
    const keep = (sub: { remove: () => void }) => { if (gone) sub.remove(); else subs.push(sub); };

    if (basic) {
      Location.watchHeadingAsync((h) => { if (h.magHeading >= 0) push(turn(h.magHeading + declination), h.accuracy); }).then(keep).catch(() => {});
    } else {
      let seen = false;
      DeviceMotion.setUpdateInterval(50);
      keep(DeviceMotion.addListener(({ rotation }) => {
        if (!rotation) return;
        seen = true;
        push(turn(headingOf(rotation.alpha, rotation.beta, rotation.gamma) + declination), noisy ? 1 : 3);
      }));
      const late = setTimeout(() => { if (!seen && !gone) setBasic(true); }, 1500);
      keep({ remove: () => clearTimeout(late) });
      let field = 0;
      Magnetometer.setUpdateInterval(200);
      keep(Magnetometer.addListener(({ x, y, z }) => {
        const now = Math.hypot(x, y, z);
        field = field ? field * 0.8 + now * 0.2 : now;
        noisy = disturbed(field, strength);
      }));
    }
    return () => { gone = true; subs.forEach((s) => s.remove()); };
  }, [enabled, basic, latitude, longitude, push]);

  return { heading, missing, request: null, denied: false };
}
