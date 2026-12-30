import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { METHODS, minutesFor, PRAYERS, type MethodId, type PrayerName, type Tuning } from '../lib/prayer';
import { useSettings } from '../lib/settings';
import { parseClock, tuningFrom, type Clock } from '../lib/tuning';
import { useSchedule } from '../lib/useSchedule';
import { BackBar, Button } from '../ui/kit';
import { useColors } from '../ui/theme';

export const methodName = (mosque: Tuning | null, method: MethodId, t: ReturnType<typeof useSettings>['t']) =>
  (mosque ? t('mosqueMethod', { f: mosque.fajr, i: mosque.isha }) : METHODS[method].label);
const clock = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

/** L'utilisateur recopie les horaires du jour de sa mosquée ; l'app en déduit ses réglages. */
export default function MosqueScreen() {
  const c = useColors();
  const { settings, update, t, rtl } = useSettings();
  const { input, now } = useSchedule();
  const [typed, setTyped] = useState<Partial<Record<PrayerName, string>>>({});
  const [wrong, setWrong] = useState<PrayerName[]>([]);
  const [done, setDone] = useState(false);
  const shown = input && minutesFor(input, now);
  const align = { textAlign: rtl ? 'right' : 'left' } as const;

  const save = () => {
    if (!input || !shown) return;
    const wanted = Object.fromEntries(PRAYERS.map((p) => [p, typed[p] === undefined ? shown[p] : parseClock(typed[p])]));
    const unread = PRAYERS.filter((p) => wanted[p] === null);
    const found = unread.length ? { wrong: unread } : tuningFrom(input, now, wanted as Clock);
    setWrong('wrong' in found ? found.wrong : []);
    setDone('tuning' in found);
    if ('tuning' in found) { update({ mosque: found.tuning }); setTyped({}); }
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <BackBar title={t('matchMosque')} />
      <ScrollView contentContainerStyle={s.page} keyboardShouldPersistTaps="handled">
        <Text style={[s.text, align, { color: c.ink }]}>{t(input ? 'matchHelp' : 'shareNeedsPlace')}</Text>
        {shown && (
          <>
            <View style={[s.card, { backgroundColor: c.card }]}>
              {PRAYERS.map((p) => (
                <View key={p} style={[s.row, { flexDirection: rtl ? 'row-reverse' : 'row' }]}>
                  <Text style={[s.name, align, { color: wrong.includes(p) ? c.danger : c.ink }]}>{t(p)}</Text>
                  <TextInput value={typed[p] ?? clock(shown[p])} accessibilityLabel={t(p)} inputMode="numeric" maxLength={5} selectTextOnFocus
                    onChangeText={(v) => {
                      // Le clavier à chiffres n'a pas toujours « : » ; on le place tout seul.
                      const digits = v.replace(/\D/g, '');
                      setTyped({ ...typed, [p]: digits.length === 4 ? `${digits.slice(0, 2)}:${digits.slice(2)}` : v });
                      setDone(false);
                    }}
                    style={[s.input, { color: c.ink, borderColor: wrong.includes(p) ? c.danger : c.line, backgroundColor: c.bg }]} />
                </View>
              ))}
            </View>
            {!!wrong.length && <Text style={[s.text, align, { color: c.danger }]}>{t('matchWrong', { p: wrong.map((p) => t(p)).join(', ') })}</Text>}
            {done && settings.mosque && <Text style={[s.text, align, { color: c.accent }]}>{t('matchDone', { m: methodName(settings.mosque, 'mwl', t) })}</Text>}
            <Button label={t('matchSave')} onPress={save} />
            {settings.mosque && <Button kind="plain" label={t('matchRemove')} onPress={() => { update({ mosque: null }); setTyped({}); setWrong([]); setDone(false); }} />}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  page: { padding: 16, gap: 14, width: '100%', maxWidth: 560, alignSelf: 'center' },
  text: { fontSize: 16, lineHeight: 23 },
  card: { borderRadius: 24, paddingHorizontal: 18, paddingVertical: 8 },
  row: { alignItems: 'center', minHeight: 60, gap: 12 },
  name: { flex: 1, fontSize: 17, fontWeight: '600' },
  input: { width: 104, minHeight: 46, borderWidth: 1, borderRadius: 12, fontSize: 20, textAlign: 'center', fontVariant: ['tabular-nums'] },
});
