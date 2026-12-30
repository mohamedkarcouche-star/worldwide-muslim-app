import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { migrateAlerts, type AlertSounds } from './alerts';
import { STRINGS, translateKey, type StringKey, type UiLang } from './i18n';
import { QURAN_LANGS, type QuranLang } from './languages';
import type { MethodId, Tuning } from './prayer';
import { setRepeat } from './recitation';
import type { ReciterId } from './reciters';
import { knownScene, type SceneId } from './scenes';

export interface Settings {
  /** Ville dessinée en décor. */
  scene: SceneId;
  lang: UiLang;
  quranLang: QuranLang;
  showTranslation: boolean;
  method: MethodId | 'auto';
  hanafi: boolean;
  /** Réglages calés sur les horaires d'une mosquée ; null = méthode choisie. */
  mosque: Tuning | null;
  reciter: ReciterId;
  alerts: AlertSounds;
  /** Nombre d'écoutes de chaque verset, de 1 à 5. */
  repeat: number;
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
    scene: 'algiers', method: 'auto', hanafi: false, mosque: null, reciter: 'sudais', alerts: {}, repeat: 1, city: null, lastRead: null,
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
      .then((raw) => {
        const { alertSound, alertPrayers, ...saved } = raw ? JSON.parse(raw) : {};
        setSettings({ ...defaults(), ...saved, scene: knownScene(saved.scene), alerts: migrateAlerts({ alerts: saved.alerts, alertSound, alertPrayers }) });
      })
      .catch(() => setSettings(defaults()));
  }, []);
  useEffect(() => {
    if (settings) AsyncStorage.setItem(KEY, JSON.stringify(settings)).catch(() => {});
  }, [settings]);

  const repeat = settings?.repeat;
  useEffect(() => { if (repeat) setRepeat(repeat); }, [repeat]);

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
