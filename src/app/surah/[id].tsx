import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View, type ListViewToken } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { isRtl } from '../../lib/languages';
import { loadText, SURAHS } from '../../lib/quran';
import { useSettings } from '../../lib/settings';
import { BackBar, TranslationToggle } from '../../ui/kit';
import { ARABIC, useColors } from '../../ui/theme';
import { useScrollTo } from '../../ui/useScrollTo';

const BASMALA = 'بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ';
interface Verse { n: number; ar: string; tr: string }

export default function SurahScreen() {
  const c = useColors();
  const params = useLocalSearchParams<{ id: string; verse?: string }>();
  const { settings, update } = useSettings();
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
          {...scroll} data={verses} keyExtractor={(v) => String(v.n)} contentContainerStyle={s.list} initialNumToRender={12}
          onViewableItemsChanged={onViewable} viewabilityConfig={VIEWABILITY}
          ListHeaderComponent={(
            <View style={s.header}>
              <Text style={[s.name, { color: c.ink }]}>{surah.name}</Text>
              {surah.id !== 1 && surah.id !== 9 && <Text style={[s.basmala, { color: c.ink }]}>{BASMALA}</Text>}
            </View>
          )}
          renderItem={({ item }) => (
            <View style={[s.verse, { borderColor: c.line }]}>
              <Text style={[s.ar, { color: c.ink }]}>{item.ar}</Text>
              <Text style={[s.tr, { color: settings.showTranslation ? c.ink : c.soft, writingDirection: rtlTr ? 'rtl' : 'ltr', textAlign: rtlTr ? 'right' : 'left' }]}>
                <Text style={{ color: c.accent, fontWeight: '700' }}>{item.n}</Text>
                {settings.showTranslation ? `  ${item.tr}` : ''}
              </Text>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}
const VIEWABILITY = { itemVisiblePercentThreshold: 30, minimumViewTime: 600 };

const s = StyleSheet.create({
  list: { paddingHorizontal: 20, paddingBottom: 40, width: '100%', maxWidth: 720, alignSelf: 'center' },
  header: { alignItems: 'center', paddingTop: 16 },
  name: { fontFamily: ARABIC, fontSize: 32, lineHeight: 68 },
  basmala: { fontFamily: ARABIC, fontSize: 24, lineHeight: 56, writingDirection: 'rtl' },
  verse: { paddingVertical: 18, gap: 10, borderBottomWidth: StyleSheet.hairlineWidth },
  ar: { fontFamily: ARABIC, fontSize: 27, lineHeight: 64, textAlign: 'right', writingDirection: 'rtl' },
  tr: { fontSize: 17, lineHeight: 26 },
});
