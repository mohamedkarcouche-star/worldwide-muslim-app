import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';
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

const within = <T,>(ms: number, work: Promise<T>) => Promise.race([work, new Promise<never>((_, reject) => setTimeout(() => reject(new Error('timeout')), ms))]);

/** Dernière position connue du téléphone : immédiate, même à l'intérieur d'un bâtiment. */
const lastKnown = () => (Platform.OS === 'web' ? Promise.resolve(null) : within(3000, Location.getLastKnownPositionAsync({ maxAge: 30 * 60_000, requiredAccuracy: 5000 })).catch(() => null));

/** Position GPS précise ; à défaut (sous un toit), celle du Wi-Fi et des antennes. */
async function locate() {
  try {
    return await within(20_000, Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Highest }));
  } catch (error) {
    if (Platform.OS === 'web') throw error;
    return within(15_000, Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }));
  }
}

export function usePlace(cityName: string | null) {
  const [place, setPlace] = useState<Place | null>(null);
  const [error, setError] = useState<PlaceError>(null);
  const [loading, setLoading] = useState(false);
  const run = useRef(0);
  const asking = useRef(false);

  /** `ask` : peut afficher la demande d'autorisation du téléphone. */
  const find = useCallback(async (ask: boolean) => {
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
      // Android met l'app en pause à chaque demande, même déjà accordée : ne demander que si nécessaire.
      const web = Platform.OS === 'web'; // Safari ne dit pas toujours que la position est déjà accordée
      let perm = await (web ? Location.requestForegroundPermissionsAsync() : Location.getForegroundPermissionsAsync());
      if (stale()) return;
      if (!perm.granted && ask && !web) {
        asking.current = true;
        try { perm = await Location.requestForegroundPermissionsAsync(); } finally { asking.current = false; }
        if (stale()) return;
      }
      if (!perm.granted) return setError('denied');
      const recent = await lastKnown();
      if (stale()) return;
      if (recent) setPlace((p) => p ?? { latitude: recent.coords.latitude, longitude: recent.coords.longitude, accuracy: recent.coords.accuracy, address: null, country: null, source: 'cached' });
      const pos = await locate().catch((error) => { if (recent) return recent; throw error; });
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
  const refresh = useCallback(() => find(true), [find]);

  useEffect(() => {
    find(true);
    // Actualise au retour dans l'app (voyage, autorisation accordée dans les réglages…).
    let previous = AppState.currentState;
    const sub = AppState.addEventListener('change', (s) => {
      // Fermer la demande d'autorisation ramène aussi dans l'app : ne pas la relancer.
      if (previous === 'background' && s === 'active' && !asking.current) find(false);
      previous = s;
    });
    return () => { run.current++; sub.remove(); };
  }, [find]);

  return { place, error, loading, refresh };
}
