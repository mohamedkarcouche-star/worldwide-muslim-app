import index from '../data/quran/index.json';
import type { QuranLang } from './languages';
import { fold as foldWords } from './text';

const fold = (s: string) => foldWords(s).replace(/ /g, '');

export interface Surah { id: number; name: string; latin: string; type: string; count: number; names: Record<string, string> }
export const SURAHS = index as Surah[];

// Chargés à la demande pour garder un démarrage rapide.
const LOADERS: Record<'ar' | QuranLang, () => Promise<{ default: unknown }>> = {
  ar: () => import('../data/quran/ar.json'),
  fr: () => import('../data/quran/fr.json'),
  en: () => import('../data/quran/en.json'),
  es: () => import('../data/quran/es.json'),
  tr: () => import('../data/quran/tr.json'),
  id: () => import('../data/quran/id.json'),
  ur: () => import('../data/quran/ur.json'),
  ru: () => import('../data/quran/ru.json'),
  bn: () => import('../data/quran/bn.json'),
  zh: () => import('../data/quran/zh.json'),
  sv: () => import('../data/quran/sv.json'),
};
export const loadText = async (lang: 'ar' | QuranLang) => (await LOADERS[lang]()).default as string[][];

export function searchSurahs(query: string, lang: string): Surah[] {
  const q = fold(query);
  if (!q) return SURAHS;
  return SURAHS.filter((s) => String(s.id) === q || [s.name, s.latin, s.names[lang] ?? ''].some((n) => fold(n).includes(q)));
}
