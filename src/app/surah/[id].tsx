import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View, type ListViewToken } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { isRtl } from '../../lib/languages';
import { loadText, SURAHS } from '../../lib/quran';
import { changeReciter, play, toggle, useRecitation } from '../../lib/recitation';
import { MAX_REPEAT, RECITERS, type ReciterId } from '../../lib/reciters';
import { useSettings } from '../../lib/settings';
import { Icon } from '../../ui/Icon';
import { BackBar, Button, TranslationToggle } from '../../ui/kit';
import { Gate, StarNumber } from '../../ui/ornaments';
import { PlayerBar } from '../../ui/PlayerBar';
import { ARABIC, useColors } from '../../ui/theme';
import { useScrollTo } from '../../ui/useScrollTo';

const BASMALA = 'بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ';
interface Verse { n: number; ar: string; tr: string }

export default function SurahScreen() {
  const c = useColors();
  const params = useLocalSearchParams<{ id: string; verse?: string }>();
  const { settings, update, t } = useSettings();
  const rec = useRecitation();
  const surah = SURAHS[Number(params.id) - 1];
  const [verses, setVerses] = useState<Verse[] | null>(null);
  const start = Math.min(Number(params.verse) || 1, surah?.count ?? 1) - 1;
  const scroll = useScrollTo<Verse>(start, verses !== null);

  useEffect(() => {
    if (!surah) return;
    let cancelled = false;
    Promise.all([loadText('ar'), loadText(settings.quranLang)]).then(([ar, tr]) => {
      if (!cancelled) setVerses(ar[surah.id - 1].map((text, i) => ({ n: i + 1, ar: text, tr: tr[surah.id - 1][i] })));
    });
    return () => { cancelled = true; };
  }, [surah, settings.quranLang]);

  const here = rec.status !== 'idle' && rec.surah === surah?.id;
  const reciting = here ? rec.verse : null;
  useEffect(() => {
    if (reciting && verses) scroll.follow(reciting - 1);
  }, [reciting]);

  const onViewable = useRef(({ viewableItems }: { viewableItems: ListViewToken[] }) => {
    const first = viewableItems[0]?.item as Verse | undefined;
    if (first && surah) update({ lastRead: { surah: surah.id, verse: first.n } });
  }).current;

  if (!surah) return <SafeAreaView style={{ flex: 1 }}><BackBar title="" /></SafeAreaView>;
  const rtlTr = isRtl(settings.quranLang);
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <BackBar title={`${surah.id}. ${surah.latin}`} right={<TranslationToggle />} />
      {!verses ? <ActivityIndicator style={{ marginTop: 48 }} color={c.accent} /> : (
        <FlatList
          {...scroll.list} data={verses} keyExtractor={(v) => String(v.n)} contentContainerStyle={s.list} initialNumToRender={12}
          onViewableItemsChanged={onViewable} viewabilityConfig={VIEWABILITY}
          ListHeaderComponent={(
            <View style={s.header}>
              <Gate>
                <Text style={[s.name, { color: c.ink }]}>{surah.name}</Text>
                <Text style={{ color: c.soft, fontSize: 15 }}>{t(surah.type === 'meccan' ? 'meccan' : 'medinan')} · {t('verses', { n: surah.count })}</Text>
              </Gate>
              <View style={s.voices}>
                {(Object.keys(RECITERS) as ReciterId[]).map((k) => {
                  const on = settings.reciter === k;
                  return (
                    <Pressable key={k} accessibilityRole="radio" aria-checked={on} onPress={() => { update({ reciter: k }); changeReciter(k); }}
                      style={[s.voice, { borderColor: on ? c.accent : c.line, backgroundColor: on ? c.glow : 'transparent' }]}>
                      <Text style={{ fontSize: 15, textAlign: 'center', fontWeight: on ? '700' : '400', color: on ? c.accent : c.ink }}>{settings.lang === 'ar' ? RECITERS[k].ar : RECITERS[k].name}</Text>
                    </Pressable>
                  );
                })}
              </View>
              <View style={s.repeat}>
                <Text style={{ color: c.soft, fontSize: 15 }}>{t('repeatVerse')}</Text>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  {Array.from({ length: MAX_REPEAT }, (_, i) => i + 1).map((n) => {
                    const on = settings.repeat === n;
                    return (
                      <Pressable key={n} accessibilityRole="radio" aria-checked={on} accessibilityLabel={`${t('repeatVerse')} : ${n}`} onPress={() => update({ repeat: n })}
                        style={[s.times, { borderColor: on ? c.accent : c.line, backgroundColor: on ? c.glow : 'transparent' }]}>
                        <Text style={{ fontSize: 16, fontWeight: on ? '700' : '400', color: on ? c.accent : c.ink }}>×{n}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
              {!here && <Button label={t('listen')} onPress={() => play(settings.reciter, surah.id)} />}
              {surah.id !== 1 && surah.id !== 9 && <Text style={[s.basmala, { color: reciting === 0 ? c.accent : c.ink }]}>{BASMALA}</Text>}
            </View>
          )}
          renderItem={({ item }) => (
            <View style={[s.verse, reciting === item.n && { backgroundColor: c.glow }]}>
              <Text style={[s.ar, { color: c.ink }]}>{item.ar}</Text>
              {settings.showTranslation && <Text style={[s.tr, { color: c.ink, writingDirection: rtlTr ? 'rtl' : 'ltr', textAlign: rtlTr ? 'right' : 'left' }]}>{item.tr}</Text>}
              <View style={s.tools}>
                <StarNumber n={item.n} size={38} />
                <Pressable accessibilityRole="button" accessibilityLabel={t('playVerse', { n: item.n })} style={s.play}
                  onPress={() => (reciting === item.n ? toggle() : play(settings.reciter, surah.id, item.n))}>
                  <Icon name={reciting === item.n && rec.status === 'playing' ? 'pause' : 'play'} color={c.accent} size={22} />
                </Pressable>
              </View>
            </View>
          )}
        />
      )}
      <PlayerBar />
    </SafeAreaView>
  );
}
const VIEWABILITY = { itemVisiblePercentThreshold: 30, minimumViewTime: 600 };

const s = StyleSheet.create({
  list: { paddingHorizontal: 12, paddingBottom: 40, width: '100%', maxWidth: 720, alignSelf: 'center' },
  header: { alignItems: 'center', paddingTop: 16, paddingBottom: 12, gap: 16 },
  voices: { flexDirection: 'row', gap: 10, width: '100%' },
  voice: { flex: 1, minHeight: 48, borderWidth: 1, borderRadius: 24, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  repeat: { alignItems: 'center', gap: 8 },
  times: { width: 50, height: 44, borderWidth: 1, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  tools: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  play: { width: 48, height: 44, alignItems: 'center', justifyContent: 'center' },
  name: { fontFamily: ARABIC, fontSize: 36, lineHeight: 76 },
  basmala: { fontFamily: ARABIC, fontSize: 24, lineHeight: 56, writingDirection: 'rtl' },
  verse: { paddingVertical: 14, paddingHorizontal: 12, borderRadius: 18, gap: 10 },
  ar: { fontFamily: ARABIC, fontSize: 27, lineHeight: 64, textAlign: 'right', writingDirection: 'rtl' },
  tr: { fontSize: 17, lineHeight: 26 },
});
