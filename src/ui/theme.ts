import { useColorScheme } from 'react-native';

// Deux ambiances des Mille et Une Nuits : l'aube (clair) et la caverne aux lanternes (sombre).
const light = { bg: '#F1EEF8', card: '#FFFFFF', ink: '#1C1336', soft: '#5D5478', line: '#DBD4E8', accent: '#8A4600', onAccent: '#FFFFFF', glow: '#FCE9C4', danger: '#A93226' };
const dark: typeof light = { bg: '#120D26', card: '#1E173A', ink: '#F4EDDE', soft: '#B0A6CC', line: '#342A58', accent: '#F0B84E', onAccent: '#231503', glow: '#3A2B47', danger: '#F1948A' };
export type Colors = typeof light;
export const useColors = (): Colors => (useColorScheme() === 'dark' ? dark : light);

export const GOLD = '#F0B84E';
export const GARNET = '#A32A40';
export const EMERALD = '#1F8A70';
export const NIGHT = ['#1A1240', '#47276F'] as const;
export const ARABIC = 'AmiriQuran_400Regular';
export const DISPLAY = 'ReemKufi_600SemiBold';
