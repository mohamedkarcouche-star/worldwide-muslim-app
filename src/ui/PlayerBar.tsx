import { router, usePathname } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SURAHS } from '../lib/quran';
import { skip, stop, toggle, useRecitation } from '../lib/recitation';
import { firstTrack, MAX_REPEAT, RECITERS } from '../lib/reciters';
import { useSettings } from '../lib/settings';
import { Icon } from './Icon';
import { DISPLAY, GOLD, NIGHT } from './theme';

/** Lecteur visible tant qu'une récitation est en cours. */
export function PlayerBar() {
  const { t, settings, rtl, update } = useSettings();
  const r = useRecitation();
  const path = usePathname();
  if (r.status === 'idle') return null;
  const surah = SURAHS[r.surah - 1];
  const control = (name: 'previous' | 'next' | 'stop', onPress: () => void, off = false) => (
    <Pressable accessibilityRole="button" accessibilityLabel={t(name)} disabled={off} onPress={onPress} style={[s.control, { opacity: off ? 0.35 : 1 }]}>
      <Icon name={name === 'stop' ? 'stop' : 'next'} color="#FFF3D6" size={20} flip={name === 'previous'} />
    </Pressable>
  );
  return (
    <View style={s.bar}>
      {r.status === 'error' && <Text accessibilityRole="alert" style={s.error}>{t('audioError')}</Text>}
      <View style={s.row}>
        <Pressable accessibilityRole="button" style={s.info}
          onPress={() => { if (path !== `/surah/${r.surah}`) router.push({ pathname: '/surah/[id]', params: { id: r.surah, verse: r.verse || 1 } }); }}>
          <Text numberOfLines={1} style={s.title}>{rtl ? surah.name : surah.latin}{r.verse ? ` · ${r.verse}` : ''}{r.verse && settings.repeat > 1 ? `  (${Math.min(r.pass, settings.repeat)}/${settings.repeat})` : ''}</Text>
          <Text numberOfLines={1} style={s.voice}>{settings.lang === 'ar' ? RECITERS[r.reciter].ar : RECITERS[r.reciter].name}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={`${t('repeatVerse')} : ${settings.repeat}`} style={s.control}
          onPress={() => update({ repeat: (settings.repeat % MAX_REPEAT) + 1 })}>
          <Text style={[s.repeat, settings.repeat > 1 && { backgroundColor: GOLD, color: '#231503' }]}>×{settings.repeat}</Text>
        </Pressable>
        {control('previous', () => skip(-1), r.verse <= firstTrack(r.surah))}
        <Pressable accessibilityRole="button" accessibilityLabel={t(r.status === 'playing' || r.status === 'loading' ? 'pause' : 'listen')} onPress={toggle} style={s.main}>
          {r.status === 'loading' ? <ActivityIndicator color="#231503" /> : <Icon name={r.status === 'playing' ? 'pause' : 'play'} color="#231503" />}
        </Pressable>
        {control('next', () => skip(1), r.verse >= surah.count)}
        {control('stop', stop)}
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  bar: { backgroundColor: NIGHT[1], borderTopWidth: 1, borderColor: GOLD, paddingHorizontal: 12, paddingVertical: 8, gap: 4 },
  row: { flexDirection: 'row', alignItems: 'center', width: '100%', maxWidth: 720, alignSelf: 'center' },
  info: { flex: 1, minHeight: 48, justifyContent: 'center', paddingHorizontal: 6 },
  title: { color: '#FFF3D6', fontFamily: DISPLAY, fontSize: 17, lineHeight: 25 },
  voice: { color: '#D9CBEF', fontSize: 13 },
  control: { width: 44, height: 48, alignItems: 'center', justifyContent: 'center' },
  repeat: { minWidth: 34, lineHeight: 28, borderRadius: 14, overflow: 'hidden', textAlign: 'center', fontSize: 15, fontWeight: '700', color: '#FFF3D6' },
  main: { width: 48, height: 48, borderRadius: 24, backgroundColor: GOLD, alignItems: 'center', justifyContent: 'center' },
  error: { color: '#FFF3D6', fontSize: 14, lineHeight: 20, textAlign: 'center' },
});
