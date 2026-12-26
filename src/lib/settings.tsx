import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { ALERT_PRAYERS, type AlertSound } from './alerts';
import { STRINGS, translateKey, type StringKey, type UiLang } from './i18n';
import { QURAN_LANGS, type QuranLang } from './languages';
import type { MethodId, PrayerName } from './prayer';
import type { ReciterId } from './reciters';

export interface Settings {
  lang: UiLang;
  quranLang: QuranLang;
  showTranslation: boolean;
  method: MethodId | 'auto';
  hanafi: boolean;
  reciter: ReciterId;
  alertSound: AlertSound;
  alertPrayers: PrayerName[];
  /** null = GPS */
  city: string | null;
  lastRead: { surah: number; verse: number } | null;
}

function defaults(): Settings {
  const code = getLocales()[0]?.languageCode ?? 'fr';
  return {
    lang: code in STRINGS ? (code as UiLang) : 'en',
    quranLang: (QURAN_LANGS as readonly string[]).includes(code) ? (code as QuranLang) : code === 'ar' ? 'fr' : 'en',
    showTranslation: code !== 'ar',
    method: 'auto', hanafi: false, reciter: 'sudais', alertSound: 'off', alertPrayers: [...ALERT_PRAYERS], city: null, lastRead: null,
  };
}

interface Ctx {
  settings: Settings;
  update: (patch: Partial<Settings>) => void;
  t: (key: StringKey, vars?: Record<string, string | number>) => string;
  rtl: boolean;
}
const SettingsContext = createContext<Ctx | null>(null);
const KEY = 'settings.v1';

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => setSettings({ ...defaults(), ...(raw ? JSON.parse(raw) : {}) }))
      .catch(() => setSettings(defaults()));
  }, []);
  useEffect(() => {
    if (settings) AsyncStorage.setItem(KEY, JSON.stringify(settings)).catch(() => {});
  }, [settings]);

  const update = useCallback((patch: Partial<Settings>) => setSettings((s) => (s ? { ...s, ...patch } : s)), []);
  const value = useMemo<Ctx | null>(() => settings && {
    settings, update, rtl: settings.lang === 'ar', t: (key, vars) => translateKey(settings.lang, key, vars),
  }, [settings, update]);
  return value ? <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider> : null;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('SettingsProvider manquant');
  return ctx;
}
