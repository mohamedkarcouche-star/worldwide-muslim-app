// Récitation verset par verset : https://everyayah.com
export const RECITERS = {
  sudais: { name: 'Abdul Rahman Al-Sudais', ar: 'عبد الرحمن السديس', dir: 'Abdurrahmaan_As-Sudais_192kbps' },
  muaiqly: { name: 'Maher Al-Muaiqly', ar: 'ماهر المعيقلي', dir: 'MaherAlMuaiqly128kbps' },
} as const;
export type ReciterId = keyof typeof RECITERS;

/** Le « verset 0 » est la basmala d'ouverture. Al-Fatiha la contient déjà et At-Tawba n'en a pas. */
export const firstTrack = (surah: number) => (surah === 1 || surah === 9 ? 1 : 0);
const pad = (n: number) => String(n).padStart(3, '0');
export const trackUrl = (reciter: ReciterId, surah: number, verse: number) =>
  `https://everyayah.com/data/${RECITERS[reciter].dir}/${verse === 0 ? '001001' : pad(surah) + pad(verse)}.mp3`;
