import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CITIES } from '../lib/cities';
import { ALERT_PRAYERS, ALERT_SOUNDS, type AlertSound } from '../lib/alerts';
import { ALERT_LABEL, UI_LANGS, type UiLang } from '../lib/i18n';
import { LANG_NAMES, QURAN_LANGS } from '../lib/languages';
import * as notifier from '../lib/notifier';
import { METHODS, type MethodId } from '../lib/prayer';
import { changeReciter } from '../lib/recitation';
import { RECITERS, type ReciterId } from '../lib/reciters';
import { useSettings } from '../lib/settings';
import { Icon } from '../ui/Icon';
import { BackBar, Button } from '../ui/kit';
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

/** Son de l'alerte, prières concernées et essai. */
function AlertSettings() {
  const c = useColors();
  const { settings, update, t, rtl } = useSettings();
  const [denied, setDenied] = useState(false);
  const row = { flexDirection: rtl ? 'row-reverse' : 'row' } as const;
  const align = { textAlign: rtl ? 'right' : 'left' } as const;
  const choose = async (alertSound: AlertSound) => {
    const ok = alertSound === 'off' || await notifier.askPermission().catch(() => false);
    setDenied(!ok);
    if (ok) update({ alertSound });
  };
  const on = settings.alertSound !== 'off';
  return (
    <>
      <Picker<AlertSound> title={t('alerts')} value={settings.alertSound} onChange={choose} help={t(notifier.RINGS_WHEN_CLOSED ? 'alertAppHelp' : 'alertWebHelp')}
        options={ALERT_SOUNDS.map((k) => [k, t(ALERT_LABEL[k])])} />
      {denied && <Text accessibilityRole="alert" style={[s.help, align, { color: c.danger }]}>{t('alertDenied')}</Text>}
      {on && (
        <View style={[s.card, { backgroundColor: c.card, paddingVertical: 16, gap: 14 }]}>
          <View style={[s.chips, row]}>
            {ALERT_PRAYERS.map((p) => {
              const active = settings.alertPrayers.includes(p);
              return (
                <Pressable key={p} accessibilityRole="checkbox" aria-checked={active}
                  onPress={() => update({ alertPrayers: active ? settings.alertPrayers.filter((x) => x !== p) : [...settings.alertPrayers, p] })}
                  style={[s.chip, { borderColor: active ? c.accent : c.line, backgroundColor: active ? c.glow : 'transparent' }]}>
                  <Text style={{ fontSize: 15, color: active ? c.accent : c.soft, fontWeight: active ? '700' : '400' }}>{t(p)}</Text>
                </Pressable>
              );
            })}
          </View>
          <Button label={t('alertTest')} onPress={() => notifier.test(settings.alertSound, t('alerts'), t('alerts'))} />
          <Text style={[s.help, align, { color: c.soft, paddingBottom: 0 }]}>{t('alertCredits')} Makkah : Seyfula Islam, Madinah : ejaz215, Wikimedia Commons, CC BY 3.0.</Text>
        </View>
      )}
    </>
  );
}

export default function SettingsScreen() {
  const { settings, update, t } = useSettings();
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <BackBar title={t('settings')} />
      <ScrollView contentContainerStyle={s.list}>
        <AlertSettings />
        <Picker title={t('location')} value={settings.city ?? 'gps'} onChange={(v) => update({ city: v === 'gps' ? null : v })}
          options={[['gps', t('myPosition')], ...CITIES.map((x): [string, string] => [x.name, x.name])]} />
        <Picker<MethodId | 'auto'> title={t('method')} value={settings.method} onChange={(method) => update({ method })} help={t('methodHelp')}
          options={[['auto', t('auto')], ...(Object.keys(METHODS) as MethodId[]).map((k): [MethodId, string] => [k, METHODS[k].label])]} />
        <Picker title={t('asrRule')} value={settings.hanafi ? 'h' : 's'} onChange={(v) => update({ hanafi: v === 'h' })}
          options={[['s', t('standard')], ['h', t('hanafi')]]} />
        <Picker title={t('appLanguage')} value={settings.lang} onChange={(lang) => update({ lang })}
          options={Object.entries(UI_LANGS) as [UiLang, string][]} />
        <Picker title={t('quranLanguage')} value={settings.quranLang} onChange={(quranLang) => update({ quranLang })} help={t('translationHelp')}
          options={QURAN_LANGS.map((k) => [k, LANG_NAMES[k]])} />
        <Picker<ReciterId> title={t('reciter')} value={settings.reciter} help={t('reciterHelp')}
          onChange={(reciter) => { update({ reciter }); changeReciter(reciter); }}
          options={(Object.keys(RECITERS) as ReciterId[]).map((k) => [k, settings.lang === 'ar' ? RECITERS[k].ar : RECITERS[k].name])} />
      </ScrollView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  list: { padding: 16, gap: 12, width: '100%', maxWidth: 640, alignSelf: 'center' },
  card: { borderRadius: 14, paddingHorizontal: 16 },
  row: { alignItems: 'center', minHeight: 68 },
  option: { alignItems: 'center', minHeight: 48, borderTopWidth: StyleSheet.hairlineWidth },
  chips: { flexWrap: 'wrap', gap: 8 },
  chip: { minHeight: 44, borderWidth: 1, borderRadius: 22, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 14 },
  value: { fontSize: 16, marginTop: 2 },
  help: { fontSize: 14, lineHeight: 20, paddingBottom: 14 },
});
