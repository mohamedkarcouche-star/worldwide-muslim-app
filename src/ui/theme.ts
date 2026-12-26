import { useColorScheme } from 'react-native';
import type { PrayerName } from '../lib/prayer';

const light = { bg: '#F3F5F6', card: '#FFFFFF', ink: '#14212B', soft: '#53636F', line: '#DCE2E6', accent: '#0F6B6B', onAccent: '#FFFFFF', danger: '#A93226' };
const dark: typeof light = { bg: '#0D1519', card: '#162127', ink: '#EAF0F2', soft: '#9DB0BA', line: '#26343C', accent: '#5CC4BC', onAccent: '#07201F', danger: '#F1948A' };
export type Colors = typeof light;
export const useColors = (): Colors => (useColorScheme() === 'dark' ? dark : light);

/** Couleur du ciel selon la période de prière en cours. Texte blanc lisible sur chacune. */
export const SKY: Record<PrayerName, string> = {
  fajr: '#3A4A80', sunrise: '#A34F3A', dhuhr: '#1F6E97', asr: '#8A5A1C', maghrib: '#8C3A52', isha: '#1B2547',
};
export const ARABIC = 'AmiriQuran_400Regular';
