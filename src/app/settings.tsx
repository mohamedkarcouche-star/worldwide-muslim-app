import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CITIES } from '../lib/cities';
import { UI_LANGS, type UiLang } from '../lib/i18n';
import { LANG_NAMES, QURAN_LANGS } from '../lib/languages';
import { METHODS, type MethodId } from '../lib/prayer';
import { methodName } from './mosque';
import { changeReciter } from '../lib/recitation';
import { RECITERS, type ReciterId } from '../lib/reciters';
import { useSettings } from '../lib/settings';
import { sceneName } from '../ui/CityScene';
import { Icon } from '../ui/Icon';
import { BackBar, Signature } from '../ui/kit';
import { useColors } from '../ui/theme';

function Picker<T extends string>({ title, value, options, onChange, help }: {
  title: string; value: T; options: [T, string][]; onChange: (v: T) => void; help?: string;
}) {
  const c = useColors();
  const { rtl } = useSettings();
  const [open, setOpen] = useState(false);
  const row = { flexDirection: rtl ? 'row-reverse' : 'row' } as const;
  const align = { textAlign: rtl ? 'right' : 'left' } as const;
  return (
    <View style={[s.card, { backgroundColor: c.card }]}>
      <Pressable accessibilityRole="button" aria-expanded={open} onPress={() => setOpen(!open)} style={[s.row, row]}>
        <View style={{ flex: 1 }}>
          <Text style={[s.label, align, { color: c.soft }]}>{title}</Text>
          <Text style={[s.value, align, { color: c.ink }]}>{options.find(([k]) => k === value)?.[1]}</Text>
        </View>
        <View style={{ transform: [{ rotate: open ? '-90deg' : '90deg' }] }}><Icon name="chevron" color={c.soft} size={20} /></View>
      </Pressable>
      {open && options.map(([k, label]) => (
        <Pressable key={k} accessibilityRole="radio" aria-checked={k === value} onPress={() => { onChange(k); setOpen(false); }}
          style={[s.option, row, { borderColor: c.line }]}>
          <Text style={[s.value, align, { flex: 1, color: k === value ? c.accent : c.ink }]}>{label}</Text>
          {k === value && <Icon name="check" color={c.accent} size={20} />}
        </Pressable>
      ))}
      {help && <Text style={[s.help, align, { color: c.soft }]}>{help}</Text>}
    </View>
  );
}

export default function SettingsScreen() {
  const c = useColors();
  const { settings, update, t, rtl } = useSettings();
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <BackBar title={t('settings')} />
      <ScrollView contentContainerStyle={s.list}>
        <Pressable accessibilityRole="button" onPress={() => router.push('/scenery')} style={[s.card, s.row, { backgroundColor: c.card, flexDirection: rtl ? 'row-reverse' : 'row' }]}>
          <View style={{ flex: 1 }}>
            <Text style={[s.label, { color: c.soft, textAlign: rtl ? 'right' : 'left' }]}>{t('scenery')}</Text>
            <Text style={[s.value, { color: c.ink, textAlign: rtl ? 'right' : 'left' }]}>{sceneName(settings.scene, settings.lang)}</Text>
          </View>
          <Icon name="chevron" color={c.soft} size={20} flip={rtl} />
        </Pressable>
        <Picker title={t('location')} value={settings.city ?? 'gps'} onChange={(v) => update({ city: v === 'gps' ? null : v })}
          options={[['gps', t('myPosition')], ...CITIES.map((x): [string, string] => [x.name, x.name])]} />
        <Pressable accessibilityRole="button" onPress={() => router.push('/mosque')} style={[s.card, s.row, { backgroundColor: c.card, flexDirection: rtl ? 'row-reverse' : 'row' }]}>
          <View style={{ flex: 1 }}>
            <Text style={[s.label, { color: c.soft, textAlign: rtl ? 'right' : 'left' }]}>{t('matchMosque')}</Text>
            <Text style={[s.value, { color: c.ink, textAlign: rtl ? 'right' : 'left' }]}>{settings.mosque ? methodName(settings.mosque, 'mwl', t) : t('matchNone')}</Text>
          </View>
          <Icon name="chevron" color={c.soft} size={20} flip={rtl} />
        </Pressable>
        <Picker<MethodId | 'auto'> title={t('method')} value={settings.method} onChange={(method) => update({ method, mosque: null })} help={t('methodHelp')}
          options={[['auto', t('auto')], ...(Object.keys(METHODS) as MethodId[]).map((k): [MethodId, string] => [k, METHODS[k].label])]} />
        <Picker title={t('asrRule')} value={settings.hanafi ? 'h' : 's'} onChange={(v) => update({ hanafi: v === 'h', mosque: null })}
          options={[['s', t('standard')], ['h', t('hanafi')]]} />
        <Picker title={t('appLanguage')} value={settings.lang} onChange={(lang) => update({ lang })}
          options={Object.entries(UI_LANGS) as [UiLang, string][]} />
        <Picker title={t('quranLanguage')} value={settings.quranLang} onChange={(quranLang) => update({ quranLang })} help={t('translationHelp')}
          options={QURAN_LANGS.map((k) => [k, LANG_NAMES[k]])} />
        <Picker<ReciterId> title={t('reciter')} value={settings.reciter} help={t('reciterHelp')}
          onChange={(reciter) => { update({ reciter }); changeReciter(reciter); }}
          options={(Object.keys(RECITERS) as ReciterId[]).map((k) => [k, settings.lang === 'ar' ? RECITERS[k].ar : RECITERS[k].name])} />
        <Text style={[s.credits, { color: c.soft }]}>{t('alertCredits')} Makkah : Seyfula Islam, Madinah : ejaz215, Wikimedia Commons, CC BY 3.0.</Text>
        <Pressable accessibilityRole="button" onPress={() => router.push('/admin')} style={{ minHeight: 44, justifyContent: 'center' }}>
          <Text style={[s.credits, { color: c.soft, paddingTop: 0 }]}>Administration</Text>
        </Pressable>
        <Signature />
      </ScrollView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  list: { padding: 16, gap: 12, width: '100%', maxWidth: 640, alignSelf: 'center' },
  card: { borderRadius: 14, paddingHorizontal: 16 },
  row: { alignItems: 'center', minHeight: 68 },
  option: { alignItems: 'center', minHeight: 48, borderTopWidth: StyleSheet.hairlineWidth },
  credits: { fontSize: 13, lineHeight: 19, textAlign: 'center', paddingTop: 8 },
  label: { fontSize: 14 },
  value: { fontSize: 16, marginTop: 2 },
  help: { fontSize: 14, lineHeight: 20, paddingBottom: 14 },
});
