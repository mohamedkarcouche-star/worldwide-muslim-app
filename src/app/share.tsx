import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View, type HostInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { makePicture, sharePicture, type Picture } from '../lib/capture';
import { APP_URL } from '../lib/link';
import { placeName } from '../lib/placeName';
import { PRAYERS, type PrayerName } from '../lib/prayer';
import { useSettings, type SceneId } from '../lib/settings';
import { useSchedule } from '../lib/useSchedule';
import { SCENES } from '../ui/CityScene';
import { BackBar, Button } from '../ui/kit';
import { SkyCard } from '../ui/SkyCard';
import { useColors } from '../ui/theme';

function Chips<T extends string>({ value, options, onChange }: { value: T; options: [T, string][]; onChange: (v: T) => void }) {
  const c = useColors();
  return (
    <View style={s.chips}>
      {options.map(([k, label]) => (
        <Pressable key={k} accessibilityRole="radio" aria-checked={k === value} onPress={() => onChange(k)}
          style={[s.chip, { borderColor: k === value ? c.accent : c.line, backgroundColor: k === value ? c.glow : 'transparent' }]}>
          <Text style={{ fontSize: 15, color: k === value ? c.accent : c.ink }}>{label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export default function ShareScreen() {
  const c = useColors();
  const { settings, update, t, rtl } = useSettings();
  const { width } = useWindowDimensions();
  const { place, schedule, time, date } = useSchedule();
  const [chosen, setChosen] = useState<PrayerName | null>(null);
  const [typed, setTyped] = useState<string | null>(null);
  const [picture, setPicture] = useState<Picture | null>(null);
  const [failed, setFailed] = useState(false);
  const card = useRef<HostInstance>(null);

  const prayer = chosen ?? schedule?.next.name;
  const at = schedule && prayer && (prayer === schedule.next.name ? schedule.next.time : schedule.today[prayer]);
  const city = typed ?? placeName(place);
  const size = Math.min(width - 32, 340);
  const label = at && prayer ? { prayer: t(prayer), time: time(at), date: date(at) } : null;
  const minute = at ? Math.floor(at.getTime() / 60_000) : 0;

  // Sur le web, l'image est prête d'avance : iPhone n'ouvre le partage que juste après un toucher.
  const key = label && [label.prayer, label.time, city, settings.scene, settings.lang, size].join('|');
  useEffect(() => {
    setPicture(null);
    setFailed(false);
    if (!key || Platform.OS !== 'web') return;
    let gone = false;
    const id = setTimeout(() => {
      makePicture(card, 1080, 1920).then((p) => { if (!gone) setPicture(p); }, () => { if (!gone) setFailed(true); });
    }, 350);
    return () => { gone = true; clearTimeout(id); };
  }, [key]);

  const share = async () => {
    if (!label) return;
    setFailed(false);
    try {
      const where = city.trim() ? ` · ${city.trim()}` : '';
      await sharePicture(picture ?? await makePicture(card, 1080, 1920), `${label.prayer} ${label.time}${where}\n${APP_URL}`);
    } catch { setFailed(true); }
  };
  const ready = !!label && (Platform.OS !== 'web' || !!picture);

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <BackBar title={t('shareSky')} />
      <ScrollView contentContainerStyle={s.page} keyboardShouldPersistTaps="handled">
        {label && at && schedule ? (
          <>
            <SkyCard ref={card} width={size} minute={minute} times={schedule.today} city={city.trim()} {...label} />
            {failed && <Text style={[s.note, { color: c.danger }]}>{t('shareFailed')}</Text>}
            <View style={{ alignSelf: 'stretch', opacity: ready ? 1 : 0.5 }}><Button label={t(ready ? 'shareButton' : 'preparing')} onPress={() => { if (ready) share(); }} /></View>
            <Chips value={prayer!} onChange={setChosen} options={PRAYERS.map((p) => [p, t(p)])} />
            <Chips<SceneId> value={settings.scene} onChange={(scene) => update({ scene })} options={(Object.keys(SCENES) as SceneId[]).map((k) => [k, t(SCENES[k].label)])} />
            <Text style={[s.label, { color: c.soft, textAlign: rtl ? 'right' : 'left' }]}>{t('cityShown')}</Text>
            <TextInput value={city} onChangeText={setTyped} maxLength={26} accessibilityLabel={t('cityShown')}
              style={[s.input, { color: c.ink, borderColor: c.line, backgroundColor: c.card, textAlign: rtl ? 'right' : 'left' }]} />
          </>
        ) : <Text style={[s.note, { color: c.soft }]}>{t('shareNeedsPlace')}</Text>}
      </ScrollView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  page: { padding: 16, gap: 14, alignItems: 'center', width: '100%', maxWidth: 460, alignSelf: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  chip: { minHeight: 44, justifyContent: 'center', borderWidth: 1, borderRadius: 22, paddingHorizontal: 14 },
  label: { fontSize: 14, alignSelf: 'stretch', marginBottom: -8 },
  input: { alignSelf: 'stretch', minHeight: 48, borderWidth: 1, borderRadius: 14, paddingHorizontal: 14, fontSize: 16 },
  note: { fontSize: 16, lineHeight: 23, textAlign: 'center' },
});
