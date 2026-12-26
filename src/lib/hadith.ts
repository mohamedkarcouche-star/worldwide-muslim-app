import bukhariIndex from '../data/hadith/bukhari/index.json';
import muslimIndex from '../data/hadith/muslim/index.json';
import { BOOK_NAMES } from './hadithNames';
import { fold, isArabic, matchers } from './text';

export type CollectionId = 'bukhari' | 'muslim';
/** Langues de traduction complètes dans la source ; les autres ont trop de hadiths manquants. */
export type HadithLang = 'fr' | 'en';
export interface Book { id: number; en: string; n: (number | string)[]; ref: string[] }
export interface Hadith { key: string; n: string; ref: string; ar: string; tr: string }

export const COLLECTIONS: Record<CollectionId, { latin: string; ar: string; books: Book[] }> = {
  bukhari: { latin: 'Sahih al-Bukhari', ar: 'صحيح البخاري', books: bukhariIndex as Book[] },
  muslim: { latin: 'Sahih Muslim', ar: 'صحيح مسلم', books: muslimIndex as Book[] },
};
export const isCollection = (v: unknown): v is CollectionId => v === 'bukhari' || v === 'muslim';
export const hadithLang = (quranLang: string): HadithLang => (quranLang === 'fr' ? 'fr' : 'en');

export function bookName(c: CollectionId, book: Book, lang: string): string {
  const names = lang === 'fr' || lang === 'ar' ? BOOK_NAMES[c][lang] : null;
  return names?.[book.id - (c === 'bukhari' ? 1 : 0)] ?? book.en;
}

type Texts = string[][];
const LOADERS: Record<CollectionId, Record<'ar' | HadithLang, () => Promise<{ default: unknown }>>> = {
  bukhari: {
    ar: () => import('../data/hadith/bukhari/ar.json'),
    fr: () => import('../data/hadith/bukhari/fr.json'),
    en: () => import('../data/hadith/bukhari/en.json'),
  },
  muslim: {
    ar: () => import('../data/hadith/muslim/ar.json'),
    fr: () => import('../data/hadith/muslim/fr.json'),
    en: () => import('../data/hadith/muslim/en.json'),
  },
};
const load = async (c: CollectionId, l: 'ar' | HadithLang) => (await LOADERS[c][l]()).default as Texts;

const make = (c: CollectionId, b: number, i: number, ar: Texts, tr: Texts): Hadith => {
  const book = COLLECTIONS[c].books[b];
  return { key: `${c}-${book.n[i]}`, n: String(book.n[i]), ref: book.ref[i] ?? '', ar: ar[b][i], tr: tr[b][i] };
};

export async function loadBook(c: CollectionId, bookId: number, lang: HadithLang): Promise<Hadith[]> {
  const b = COLLECTIONS[c].books.findIndex((x) => x.id === bookId);
  if (b < 0) return [];
  const [ar, tr] = await Promise.all([load(c, 'ar'), load(c, lang)]);
  return ar[b].map((_, i) => make(c, b, i, ar, tr));
}

export interface Match { hadith: Hadith; book: Book }
export const MAX_RESULTS = 100;

/** Recherche par numéro, ou par mots (tous présents) dans l'arabe ou la traduction, selon l'alphabet saisi. */
export async function searchHadiths(c: CollectionId, query: string, lang: HadithLang, cancelled: () => boolean): Promise<Match[]> {
  const words = matchers(query);
  if (!words.length) return [];
  const compact = fold(query).replace(/ /g, '');
  const number = /^\d+[a-z]*$/.test(compact) ? compact : null;
  const [ar, tr] = await Promise.all([load(c, 'ar'), load(c, lang)]);
  const texts = isArabic(query) ? ar : tr;
  const { books } = COLLECTIONS[c];
  const out: Match[] = [];
  let seen = 0;
  for (let b = 0; b < books.length; b++) {
    for (let i = 0; i < books[b].n.length; i++) {
      // Rend la main régulièrement pour que l'écran reste fluide.
      if (++seen % 200 === 0) {
        await new Promise((r) => setTimeout(r, 0));
        if (cancelled()) return out;
      }
      const ref = books[b].ref[i] ?? '';
      const hit = number
        ? String(books[b].n[i]) === number || ref === number || ref.replace(/[a-z]+$/, '') === number
        : words.every((w) => w.test(texts[b][i]));
      if (hit) out.push({ hadith: make(c, b, i, ar, tr), book: books[b] });
      if (out.length >= MAX_RESULTS) return out;
    }
  }
  return out;
}
