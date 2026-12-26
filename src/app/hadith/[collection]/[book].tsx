import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { bookName, COLLECTIONS, hadithLang, isCollection, loadBook, type Hadith } from '../../../lib/hadith';
import { useSettings } from '../../../lib/settings';
import { BackBar, TranslationToggle } from '../../../ui/kit';
import { useColors } from '../../../ui/theme';
import { useScrollTo } from '../../../ui/useScrollTo';

export default function HadithBookScreen() {
  const c = useColors();
  const params = useLocalSearchParams<{ collection: string; book: string; n?: string }>();
  const { settings, t, rtl } = useSettings();
  const collection = isCollection(params.collection) ? params.collection : 'bukhari';
  const book = COLLECTIONS[collection].books.find((b) => b.id === Number(params.book));
  const lang = hadithLang(settings.quranLang);
  const [hadiths, setHadiths] = useState<Hadith[] | null>(null);
  const start = book && params.n ? Math.max(0, book.n.findIndex((n) => String(n) === params.n)) : 0;
  const scroll = useScrollTo<Hadith>(start, hadiths !== null);

  useEffect(() => {
    if (!book) return;
    let cancelled = false;
    loadBook(collection, book.id, lang).then((h) => { if (!cancelled) setHadiths(h); });
    return () => { cancelled = true; };
  }, [collection, book, lang]);

  if (!book) return <SafeAreaView style={{ flex: 1 }}><BackBar title="" /></SafeAreaView>;
  const show = settings.showTranslation;
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <BackBar title={bookName(collection, book, settings.lang)} right={<TranslationToggle />} />
      {!hadiths ? <ActivityIndicator style={{ marginTop: 48 }} color={c.accent} /> : (
        <FlatList
          {...scroll.list} data={hadiths} keyExtractor={(h) => h.key} initialNumToRender={6} contentContainerStyle={s.list}
          ListHeaderComponent={show ? <Text style={[s.note, { color: c.soft, textAlign: rtl ? 'right' : 'left' }]}>{t('hadithNote')}</Text> : undefined}
          renderItem={({ item }) => (
            <View style={[s.item, { borderColor: c.line }]}>
              <Text selectable style={[s.ref, { color: c.accent, textAlign: rtl ? 'right' : 'left' }]}>
                {rtl ? COLLECTIONS[collection].ar : COLLECTIONS[collection].latin} {item.ref || item.n}
                {item.ref ? <Text style={{ color: c.soft, fontWeight: '400' }}>  ·  {t('hadithNo', { n: item.n })}</Text> : null}
              </Text>
              <Text selectable style={[s.ar, { color: c.ink }]}>{item.ar}</Text>
              {show && <Text selectable style={[s.tr, { color: item.tr ? c.ink : c.soft }]}>{item.tr || t('noTranslation')}</Text>}
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  list: { paddingHorizontal: 20, paddingBottom: 40, width: '100%', maxWidth: 720, alignSelf: 'center' },
  note: { fontSize: 14, lineHeight: 20, paddingTop: 16 },
  item: { paddingVertical: 20, gap: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  ref: { fontSize: 14, fontWeight: '700' },
  ar: { fontSize: 21, lineHeight: 40, textAlign: 'right', writingDirection: 'rtl' },
  tr: { fontSize: 17, lineHeight: 26 },
});
