import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import { Accelerometer, DeviceMotion, Magnetometer, MagnetometerUncalibrated } from 'expo-sensors';
import { useCallback, useEffect, useRef, useState } from 'react';
import { coverage, dipOf, headingFrom, headingOf, magnetBias, magnetism, minus, trusted, turn, type Vec } from './heading';
import type { Compass } from './useHeading';
import { useSmoothHeading } from './useSmoothHeading';

const KEY = 'compass.bias.v1';
const LIMIT = 45_000;
const mix = (old: Vec | null, now: Vec, k: number): Vec => (old ? [old[0] + (now[0] - old[0]) * k, old[1] + (now[1] - old[1]) * k, old[2] + (now[2] - old[2]) * k] : now);

/**
 * Android. Trois façons de lire le cap, de la meilleure à la plus simple :
 * 1. après le réglage guidé : aimant brut, moins l'erreur mesurée (téléphone et coque) ;
 * 2. capteur combiné du téléphone (aimant + gyroscope + accéléromètre) ;
 * 3. boussole simple, si le téléphone n'a pas ce capteur.
 * Dans tous les cas, le champ mesuré est comparé à celui de la Terre à cet endroit avant d'afficher une direction sûre.
 */
export function useHeading(enabled: boolean, latitude: number, longitude: number): Compass {
  const [basic, setBasic] = useState(false);
  const [raw, setRaw] = useState(false);
  const [bias, setBias] = useState<Vec | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [result, setResult] = useState<'done' | 'failed' | null>(null);
  const [detail, setDetail] = useState<string>();
  const { heading, missing, push } = useSmoothHeading(enabled, bias ? 250 : basic ? 350 : 110);
  const running = progress !== null;
  const points = useRef<Vec[]>([]);

  useEffect(() => {
    MagnetometerUncalibrated.isAvailableAsync().then((ok) => {
      setRaw(ok);
      if (ok) AsyncStorage.getItem(KEY).then((v) => { if (v) setBias(JSON.parse(v)); });
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const normal = magnetism(latitude, longitude);
    let gone = false;
    let unsure = false;
    let up: Vec | null = null;
    let field: Vec | null = null;
    let wrongSince = 0;
    let shownAt = 0;
    const subs: { remove: () => void }[] = [];
    const keep = (sub: { remove: () => void }) => { if (gone) sub.remove(); else subs.push(sub); };

    Accelerometer.setUpdateInterval(50);
    keep(Accelerometer.addListener(({ x, y, z }) => { up = mix(up, [x, y, z], 0.4); }));

    const sensor = bias ? MagnetometerUncalibrated : Magnetometer;
    sensor.setUpdateInterval(50);
    keep(sensor.addListener(({ x, y, z }) => {
      field = mix(field, bias ? minus([x, y, z], bias) : [x, y, z], 0.4);
      if (!up) return;
      const now = Date.now();
      if (trusted(field, up, normal)) { wrongSince = 0; unsure = false; } else if (!wrongSince) wrongSince = now; else if (now - wrongSince > 1000) unsure = true;
      if (bias) push(turn(headingFrom(field, up) + normal.declination), unsure ? 1 : 3);
      if (now - shownAt > 1000) {
        shownAt = now;
        setDetail(`${bias ? 'R' : basic ? 'S' : 'C'} · ${Math.round(Math.hypot(...field))}/${Math.round(normal.strength)} µT · ${Math.round(dipOf(field, up))}/${Math.round(normal.dip)}°`);
      }
    }));

    if (!bias && basic) {
      Location.watchHeadingAsync((h) => { if (h.magHeading >= 0) push(turn(h.magHeading + normal.declination), unsure ? 1 : 3); }).then(keep).catch(() => {});
    } else if (!bias) {
      let seen = false;
      DeviceMotion.setUpdateInterval(50);
      keep(DeviceMotion.addListener(({ rotation }) => {
        if (!rotation) return;
        seen = true;
        push(turn(headingOf(rotation.alpha, rotation.beta, rotation.gamma) + normal.declination), unsure ? 1 : 3);
      }));
      const late = setTimeout(() => { if (!seen && !gone) setBasic(true); }, 1500);
      keep({ remove: () => clearTimeout(late) });
    }
    return () => { gone = true; subs.forEach((s) => s.remove()); };
  }, [enabled, basic, bias, latitude, longitude, push]);

  // Réglage : on relève l'aimant brut pendant que l'utilisateur tourne le téléphone.
  useEffect(() => {
    if (!running) return;
    if (!enabled) { setProgress(null); return; }
    const { strength } = magnetism(latitude, longitude);
    const started = Date.now();
    points.current = [];
    MagnetometerUncalibrated.setUpdateInterval(50);
    const sub = MagnetometerUncalibrated.addListener(({ x, y, z }) => { points.current.push([x, y, z]); });
    const id = setInterval(() => {
      const share = coverage(points.current, strength);
      const late = Date.now() - started > LIMIT;
      if (share < 1 && !late) { setProgress(share); return; }
      const found = share >= 0.8 ? magnetBias(points.current, strength) : null;
      if (!found && !late) { setProgress(0.95); return; }
      if (found) { setBias(found); AsyncStorage.setItem(KEY, JSON.stringify(found)).catch(() => {}); }
      setResult(found ? 'done' : 'failed');
      setProgress(null);
    }, 400);
    return () => { clearInterval(id); sub.remove(); };
  }, [running, enabled, latitude, longitude]);

  const start = useCallback(() => { setResult(null); setProgress(0); }, []);
  return { heading, missing, request: null, denied: false, detail, calibration: raw ? { start, progress, result } : undefined };
}
