/** Langues dans lesquelles une traduction du Coran est embarquée. */
export const QURAN_LANGS = ['fr', 'en', 'es', 'tr', 'id', 'ur', 'ru', 'bn', 'zh', 'sv'] as const;
export type QuranLang = (typeof QURAN_LANGS)[number];
export const LANG_NAMES: Record<QuranLang, string> = {
  fr: 'Français', en: 'English', es: 'Español', tr: 'Türkçe', id: 'Bahasa Indonesia', ur: 'اردو', ru: 'Русский', bn: 'বাংলা', zh: '中文', sv: 'Svenska',
};
export const isRtl = (lang: string) => ['ar', 'ur'].includes(lang);
