import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { bookName, COLLECTIONS, hadithLang, MAX_RESULTS, searchHadiths, type Book, type CollectionId, type Match } from '../../lib/hadith';
import { useSettings } from '../../lib/settings';
import { useColors } from '../../ui/theme';

export default function HadithScreen() {
  const c = useColors();
  const { settings, t, rtl } = useSettings();
  const [collection, setCollection] = useState<CollectionId>('bukhari');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Match[] | null>(null);
  const searching = query.trim().length > 0;
  const lang = hadithLang(settings.quranLang);
  const { books } = COLLECTIONS[collection];
  const row = { flexDirection: rtl ? 'row-reverse' : 'row' } as const;
  const align = { textAlign: rtl ? 'right' : 'left' } as const;

  useEffect(() => {
    setResults(null);
    if (!searching) return;
    let cancelled = false;
    const id = setTimeout(async () => {
      const found = await searchHadiths(collection, query, lang, () => cancelled);
      if (!cancelled) setResults(found);
    }, 400);
    return () => { cancelled = true; clearTimeout(id); };
  }, [collection, query, searching, lang]);

  const open = (book: Book, n?: string) => router.push({ pathname: '/hadith/[collection]/[book]', params: { collection, book: book.id, ...(n ? { n } : {}) } });

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1 }}>
      <View style={s.head}>
        <View style={[s.tabs, row, { backgroundColor: c.card, borderColor: c.line }]}>
          {(Object.keys(COLLECTIONS) as CollectionId[]).map((k) => {
            const on = k === collection;
            return (
              <Pressable key={k} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => setCollection(k)}
                style={[s.tab, on && { backgroundColor: c.accent }]}>
                <Text style={{ fontSize: 16, fontWeight: '600', color: on ? c.onAccent : c.ink }}>{rtl ? COLLECTIONS[k].ar : COLLECTIONS[k].latin}</Text>
              </Pressable>
            );
          })}
        </View>
        <TextInput value={query} onChangeText={setQuery} placeholder={t('searchHadith')} accessibilityLabel={t('searchHadith')} placeholderTextColor={c.soft}
          autoCorrect={false} style={[s.search, align, { color: c.ink, backgroundColor: c.card, borderColor: c.line }]} />
      </View>
      {searching ? (results === null ? <ActivityIndicator color={c.accent} style={{ marginTop: 32 }} /> : (
        <FlatList
          data={results} keyExtractor={(m) => m.hadith.key} keyboardShouldPersistTaps="handled" contentContainerStyle={s.list}
          ListHeaderComponent={results.length ? (
            <Text style={[s.meta, align, { color: c.soft }]}>{t('results', { n: results.length >= MAX_RESULTS ? `${MAX_RESULTS}+` : results.length })}</Text>
          ) : undefined}
          ListEmptyComponent={<Text style={[s.none, { color: c.soft }]}>{t('noHadith')}</Text>}
          renderItem={({ item: { hadith, book } }) => (
            <Pressable accessibilityRole="button" onPress={() => open(book, hadith.n)}
              style={({ pressed }) => [s.result, { borderColor: c.line, opacity: pressed ? 0.6 : 1 }]}>
              <Text style={[s.meta, align, { color: c.accent }]}>{hadith.ref || hadith.n} · {bookName(collection, book, settings.lang)}</Text>
              <Text numberOfLines={3} style={rtl || !hadith.tr ? [s.snippetAr, { color: c.ink }] : [s.snippet, { color: c.ink }]}>{rtl || !hadith.tr ? hadith.ar : hadith.tr}</Text>
            </Pressable>
          )}
        />
      )) : (
        <FlatList
          key={collection} data={books} keyExtractor={(b) => String(b.id)} keyboardShouldPersistTaps="handled" contentContainerStyle={s.list} initialNumToRender={14}
          renderItem={({ item }) => (
            <Pressable accessibilityRole="button" onPress={() => open(item)}
              style={({ pressed }) => [s.item, row, { borderColor: c.line, opacity: pressed ? 0.6 : 1 }]}>
              <Text style={[s.num, { color: c.accent }]}>{item.id || '–'}</Text>
              <View style={{ flex: 1 }}>
                <Text style={[s.name, align, { color: c.ink }]}>{bookName(collection, item, settings.lang)}</Text>
                <Text style={[s.meta, align, { color: c.soft }]}>{t('hadiths', { n: item.n.length })}</Text>
              </View>
            </Pressable>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  head: { padding: 16, gap: 12, width: '100%', maxWidth: 720, alignSelf: 'center' },
  tabs: { borderRadius: 12, borderWidth: 1, overflow: 'hidden' },
  tab: { flex: 1, minHeight: 46, alignItems: 'center', justifyContent: 'center' },
  search: { minHeight: 48, borderRadius: 12, borderWidth: 1, paddingHorizontal: 16, fontSize: 16 },
  list: { paddingHorizontal: 16, paddingBottom: 24, width: '100%', maxWidth: 720, alignSelf: 'center' },
  item: { alignItems: 'center', gap: 14, minHeight: 68, paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth },
  num: { width: 34, fontSize: 16, fontWeight: '600', textAlign: 'center', fontVariant: ['tabular-nums'] },
  name: { fontSize: 17, fontWeight: '600', lineHeight: 24 },
  meta: { fontSize: 14, marginTop: 2 },
  result: { gap: 6, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth },
  snippet: { fontSize: 16, lineHeight: 23 },
  snippetAr: { fontSize: 18, lineHeight: 32, textAlign: 'right', writingDirection: 'rtl' },
  none: { textAlign: 'center', paddingTop: 40, fontSize: 16 },
});
