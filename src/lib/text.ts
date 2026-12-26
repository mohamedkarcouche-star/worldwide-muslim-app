/** Forme simplifiée pour la recherche : sans accents, sans voyelles arabes, variantes de lettres unifiées. */
export const fold = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f\u0610-\u061a\u0640\u064b-\u065f\u0670\u06d6-\u06ed\u08d3-\u08ff]/g, '')
    .replace(/[ٱأإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
    .toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

const MARKS = '[\\u0610-\\u061a\\u0640\\u064b-\\u065f\\u0670\\u06d6-\\u06ed\\u08d3-\\u08ff]*';
const VARIANTS: Record<string, string> = {
  a: 'aàâäáãā', c: 'cç', e: 'eéèêë', i: 'iîïíīıİ', n: 'nñ', o: 'oôöóõ', s: 'sş', g: 'gğ', u: 'uùûüúū', y: 'yÿ',
  ا: 'اأإآٱ', ي: 'يى', ه: 'هة',
};
/**
 * Une expression par mot, à appliquer au texte brut. Simplifier 15 Mo de texte à chaque recherche
 * serait trop lent sur un téléphone ; ici, seule la requête est transformée.
 */
export const matchers = (query: string): RegExp[] =>
  fold(query).split(' ').filter(Boolean).map((word) =>
    new RegExp([...word].map((ch) => (VARIANTS[ch] ? `[${VARIANTS[ch]}]` : ch)).join(/[\u0600-\u06ff]/.test(word) ? MARKS : ''), 'i'));
export const isArabic = (s: string) => /[\u0600-\u06ff]/.test(s);
