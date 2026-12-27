import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { CITIES } from './cities';

export interface Place {
  latitude: number;
  longitude: number;
  accuracy: number | null;
  address: string | null;
  city?: string | null;
  country: string | null;
  timeZone?: string;
  source: 'gps' | 'cached' | 'city';
}
export type PlaceError = 'denied' | 'failed' | null;
const KEY = 'place.v1';

async function describe(latitude: number, longitude: number) {
  try {
    const [a] = await Location.reverseGeocodeAsync({ latitude, longitude });
    if (!a) return null;
    const street = [a.streetNumber, a.street].filter(Boolean).join(' ');
    const town = [a.postalCode, a.city ?? a.subregion ?? a.region].filter(Boolean).join(' ');
    return { address: [street, town, a.country].filter(Boolean).join(', ') || null, city: a.city, country: a.isoCountryCode };
  } catch {
    return null; // hors ligne, ou web : les coordonnées suffisent
  }
}

export function usePlace(cityName: string | null) {
  const [place, setPlace] = useState<Place | null>(null);
  const [error, setError] = useState<PlaceError>(null);
  const [loading, setLoading] = useState(false);
  const run = useRef(0);

  const refresh = useCallback(async () => {
    const id = ++run.current;
    const stale = () => id !== run.current;
    setError(null);
    const city = CITIES.find((c) => c.name === cityName);
    if (city) {
      setLoading(false);
      setPlace({ ...city, address: city.name, city: city.name, accuracy: null, source: 'city' });
      return;
    }
    setLoading(true);
    // Ne pas garder à l'écran la ville choisie auparavant comme si c'était la position réelle.
    setPlace((p) => (p?.source === 'city' ? null : p));
    try {
      const cached = await AsyncStorage.getItem(KEY);
      if (stale()) return;
      if (cached) setPlace((p) => p ?? { ...JSON.parse(cached), source: 'cached' });
      const perm = await Location.requestForegroundPermissionsAsync();
      if (stale()) return;
      if (!perm.granted) return setError('denied');
      const pos = await Promise.race([
        Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Highest }),
        new Promise<never>((_, reject) => setTimeout(() => reject(new Error('timeout')), 20_000)),
      ]);
      if (stale()) return;
      const { latitude, longitude, accuracy } = pos.coords;
      const base: Place = { latitude, longitude, accuracy, address: null, country: null, source: 'gps' };
      setPlace(base);
      const info = await describe(latitude, longitude);
      if (stale()) return;
      const full = { ...base, ...info };
      setPlace(full);
      AsyncStorage.setItem(KEY, JSON.stringify(full)).catch(() => {});
    } catch {
      if (!stale()) setError('failed');
    } finally {
      if (!stale()) setLoading(false);
    }
  }, [cityName]);

  useEffect(() => {
    refresh();
    // Actualise au retour dans l'app (voyage, autorisation accordée dans les réglages…).
    let previous = AppState.currentState;
    const sub = AppState.addEventListener('change', (s) => {
      if (previous === 'background' && s === 'active') refresh();
      previous = s;
    });
    return () => { run.current++; sub.remove(); };
  }, [refresh]);

  return { place, error, loading, refresh };
}
