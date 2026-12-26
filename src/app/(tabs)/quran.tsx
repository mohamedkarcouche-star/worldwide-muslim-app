import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { searchSurahs, SURAHS } from '../../lib/quran';
import { useSettings } from '../../lib/settings';
import { ArcadeHeader, StarNumber } from '../../ui/ornaments';
import { ARABIC, DISPLAY, useColors } from '../../ui/theme';

export default function QuranScreen() {
  const c = useColors();
  const { settings, t, rtl } = useSettings();
  const [query, setQuery] = useState('');
  const surahs = useMemo(() => searchSurahs(query, settings.quranLang), [query, settings.quranLang]);
  const last = settings.lastRead;
  const row = { flexDirection: rtl ? 'row-reverse' : 'row' } as const;
  const align = { textAlign: rtl ? 'right' : 'left' } as const;

  return (
    <View style={{ flex: 1 }}>
      <ArcadeHeader title={t('tabQuran')} />
      <View style={s.head}>
        <TextInput value={query} onChangeText={setQuery} placeholder={t('search')} accessibilityLabel={t('search')} placeholderTextColor={c.soft}
          autoCorrect={false} style={[s.search, align, { color: c.ink, backgroundColor: c.card, borderColor: c.line }]} />
        {last && !query && (
          <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/surah/[id]', params: { id: last.surah, verse: last.verse } })}
            style={[s.resume, row, { backgroundColor: c.accent }]}>
            <Text style={[s.resumeText, { color: c.onAccent }]}>{t('resume')}</Text>
            <Text style={{ color: c.onAccent, fontSize: 15 }}>{SURAHS[last.surah - 1].latin} · {last.verse}</Text>
          </Pressable>
        )}
      </View>
      <FlatList
        data={surahs} keyExtractor={(x) => String(x.id)} keyboardShouldPersistTaps="handled" contentContainerStyle={s.list} initialNumToRender={14}
        ListEmptyComponent={<Text style={[s.none, { color: c.soft }]}>{t('noResult')}</Text>}
        renderItem={({ item }) => (
          <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/surah/[id]', params: { id: item.id } })}
            style={({ pressed }) => [s.item, row, { borderColor: c.line, opacity: pressed ? 0.6 : 1 }]}>
            <StarNumber n={item.id} />
            <View style={{ flex: 1 }}>
              <Text style={[s.latin, align, { color: c.ink }]}>{item.latin}</Text>
              <Text style={[s.meta, align, { color: c.soft }]}>
                {[rtl ? null : item.names[settings.quranLang], t(item.type === 'meccan' ? 'meccan' : 'medinan'), t('verses', { n: item.count })].filter(Boolean).join(' · ')}
              </Text>
            </View>
            <Text style={[s.arabic, { color: c.ink }]}>{item.name}</Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const s = StyleSheet.create({
  head: { padding: 16, gap: 12, width: '100%', maxWidth: 720, alignSelf: 'center' },
  search: { minHeight: 48, borderRadius: 24, borderWidth: 1, paddingHorizontal: 20, fontSize: 16 },
  resume: { minHeight: 52, borderRadius: 24, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  resumeText: { fontSize: 16, fontWeight: '600' },
  list: { paddingHorizontal: 16, paddingBottom: 24, width: '100%', maxWidth: 720, alignSelf: 'center' },
  item: { alignItems: 'center', gap: 14, minHeight: 72, borderBottomWidth: StyleSheet.hairlineWidth },
  latin: { fontSize: 18, lineHeight: 26, fontFamily: DISPLAY },
  meta: { fontSize: 14, marginTop: 2 },
  arabic: { fontFamily: ARABIC, fontSize: 21, lineHeight: 44 },
  none: { textAlign: 'center', paddingTop: 40, fontSize: 16 },
});
