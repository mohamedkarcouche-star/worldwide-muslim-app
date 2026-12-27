import { CITIES } from './cities.ts';
import { distanceKm } from './prayer.ts';

/** Nom de ville à montrer en public : jamais l'adresse exacte. Vide si aucune ville connue n'est proche. */
export function placeName(place: { latitude: number; longitude: number; city?: string | null } | null): string {
  if (!place) return '';
  if (place.city) return place.city;
  const near = CITIES.map((c) => ({ name: c.name, d: distanceKm(place.latitude, place.longitude, c.latitude, c.longitude) })).sort((a, b) => a.d - b.d)[0];
  return near.d < 15 ? near.name : '';
}
