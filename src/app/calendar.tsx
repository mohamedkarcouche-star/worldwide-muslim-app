import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View, type HostInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { civil, FEAST_NAMES } from '../lib/calendarNames';
import { canPrint, makeJpeg, makePdfFile, printPdf, sharePdf, type Pdf } from '../lib/capture';
import { pickCreation, useCreation } from '../lib/customScene';
import { feastsBetween, today, yearsFrom } from '../lib/hijri';
import { pdfOf } from '../lib/pdf';
import { knownScene, SCENES, type SceneId } from '../lib/scenes';
import { useSettings } from '../lib/settings';
import { CalendarPage, pageSky, PAGES, pageTitle, SHEET, yearTitle } from '../ui/CalendarPage';
import { CityScene, sceneName } from '../ui/CityScene';
import { Icon } from '../ui/Icon';
import { BackBar, Button } from '../ui/kit';
import { H, W } from '../ui/sceneKit';
import { NIGHT, useColors } from '../ui/theme';

const KEY = 'calendar.v1';
/** Couverture, puis un décor par mois. */
const PICTURES: SceneId[] = ['madinah', 'istanbul', 'quds', 'paris', 'cairo', 'algiers', 'abuDhabi', 'rabat', 'kualaLumpur', 'london', 'tunis', 'sarajevo', 'delhi'];
const TILES: SceneId[] = ['custom', ...SCENES];
const TILE = 84;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function CalendarScreen() {
  const c = useColors();
  const { settings: { lang }, t, rtl } = useSettings();
  const { width } = useWindowDimensions();
  const creation = useCreation();
  const now = today();
  const years = yearsFrom(now);
  const [choice, setChoice] = useState(0);
  const year = years[choice];
  const [page, setPage] = useState(0);
  const [pictures, setPictures] = useState(PICTURES);
  const [onlyPage, setOnlyPage] = useState(false);
  const [drawing, setDrawing] = useState<{ n: number; of: number } | null>(null);
  const [pdf, setPdf] = useState<Pdf | null>(null);
  const [failed, setFailed] = useState<'calendarFailed' | 'creationFailed' | null>(null);
  const sheet = useRef<HostInstance>(null);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    AsyncStorage.getItem(KEY).then((raw) => {
      const saved = raw && JSON.parse(raw);
      if (Array.isArray(saved) && saved.length === PAGES) setPictures(saved.map(knownScene));
    }).catch(() => {});
    return () => { alive.current = false; };
  }, []);
  // Le fichier préparé ne vaut plus rien dès que son contenu change.
  useEffect(() => setPdf(null), [choice, pictures, onlyPage, lang, creation, onlyPage ? page : -1]);

  const choose = async (id: SceneId) => {
    setFailed(null);
    try { if (id === 'custom' && !creation && !(await pickCreation())) return; } catch { return setFailed('creationFailed'); }
    const next = pictures.map((p, i) => (i === page ? id : p));
    setPictures(next);
    AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
  };
  const make = async () => {
    const shown = page;
    const list = onlyPage ? [page] : Array.from({ length: PAGES }, (_, i) => i);
    const { width: w, height: h } = SHEET.print;
    setFailed(null);
    try {
      const pages = [];
      for (const [i, p] of list.entries()) {
        setDrawing({ n: i + 1, of: list.length });
        setPage(p);
        await wait(canPrint ? 350 : 120); // laisse la page se dessiner avant de la photographier
        if (!alive.current) return;
        pages.push({ jpeg: await makeJpeg(sheet, w, h), width: w, height: h });
      }
      const file = await makePdfFile(pdfOf(pages), `calendrier-musulman-${year.year}${onlyPage && page ? `-${page}` : ''}.pdf`);
      if (alive.current) setPdf(file);
    } catch { if (alive.current) setFailed('calendarFailed'); }
    setPage(shown);
    setDrawing(null);
  };
  const send = (action: typeof sharePdf) => async () => { if (pdf) try { await action(pdf); } catch { setFailed('calendarFailed'); } };

  const room = Math.min(width - 32, 700);
  const zoom = room / SHEET.width;
  const align = { textAlign: rtl ? 'right' : 'left' } as const;
  const row = { flexDirection: rtl ? 'row-reverse' : 'row' } as const;
  const left = (n: number) => (n === 0 ? t('isToday') : n === 1 ? t('tomorrow') : t('inDays', { n }));
  const chip = (on: boolean) => [s.chip, { borderColor: on ? c.accent : c.line, backgroundColor: on ? c.glow : 'transparent' }];
  const chipText = (on: boolean) => ({ fontSize: 15, color: on ? c.accent : c.ink });
  const turn = (by: number) => { if (!drawing) setPage((page + by + PAGES) % PAGES); };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <BackBar title={t('calendar')} />
      <ScrollView contentContainerStyle={s.page}>
        <View style={[s.chips, row]}>
          {years.map((y, i) => (
            <Pressable key={i} accessibilityRole="radio" aria-checked={i === choice} disabled={!!drawing} onPress={() => setChoice(i)} style={chip(i === choice)}>
              <Text style={chipText(i === choice)}>{yearTitle(y, t)}</Text>
            </Pressable>
          ))}
        </View>
        <View style={{ width: room, height: SHEET.height * zoom, overflow: 'hidden', borderRadius: 8 }}>
          <View style={{ width: SHEET.width, height: SHEET.height, transformOrigin: 'top left', transform: [{ scale: zoom }] }}>
            <CalendarPage ref={sheet} year={year} page={page} scene={pictures[page]} />
          </View>
        </View>
        <View style={[s.pager, row]}>
          <Pressable accessibilityRole="button" accessibilityLabel={t('previousPage')} onPress={() => turn(-1)} style={s.arrow}><Icon name="back" color={c.accent} flip={rtl} /></Pressable>
          <View style={{ flex: 1 }}>
            <Text style={[s.title, { color: c.ink }]}>{pageTitle(year, page, lang, t)}</Text>
            <Text style={[s.small, { color: c.soft, textAlign: 'center' }]}>{t('pageOf', { n: page + 1, m: PAGES })}</Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel={t('nextPage')} onPress={() => turn(1)} style={s.arrow}><Icon name="back" color={c.accent} flip={!rtl} /></Pressable>
        </View>

        <View style={[s.chips, row]}>
          {[false, true].map((only) => (
            <Pressable key={String(only)} accessibilityRole="radio" aria-checked={only === onlyPage} disabled={!!drawing} onPress={() => setOnlyPage(only)} style={chip(only === onlyPage)}>
              <Text style={chipText(only === onlyPage)}>{t(only ? 'onePage' : 'wholeYear')}</Text>
            </Pressable>
          ))}
        </View>
        {failed && <Text style={[s.small, { color: c.danger, textAlign: 'center' }]}>{t(failed)}</Text>}
        <View style={s.actions}>
          {drawing ? <View style={{ opacity: 0.6 }}><Button label={t('drawingPage', { n: drawing.n, m: drawing.of })} onPress={() => {}} /></View>
            : !pdf ? <Button label={t(onlyPage ? 'makePage' : 'makeCalendar')} onPress={make} />
              : canPrint ? (
                <>
                  <Button label={t('printNow')} onPress={send(printPdf)} />
                  <Button kind="plain" label={t('savePdf')} onPress={send(sharePdf)} />
                </>
              ) : <Button label={t('printOrSave')} onPress={send(sharePdf)} />}
          <Text style={[s.small, { color: c.soft, textAlign: 'center' }]}>{t('printHelp')}</Text>
        </View>

        <Text style={[s.heading, align, { color: c.ink }]}>{t('pagePicture')}</Text>
        <FlatList horizontal inverted={rtl} data={TILES} keyExtractor={(id) => id} style={s.strip} initialNumToRender={5} windowSize={3} maxToRenderPerBatch={4}
          extraData={[page, pictures, creation]} contentContainerStyle={{ gap: 10 }}
          renderItem={({ item }) => {
            const on = item === pictures[page];
            const label = sceneName(item, lang);
            return (
              <Pressable accessibilityRole="radio" aria-checked={on} accessibilityLabel={label} disabled={!!drawing} onPress={() => choose(item)} style={{ width: TILE }}>
                <View style={[s.tile, { borderWidth: on ? 3 : 0, borderColor: c.accent }]}>
                  {/* Même ciel que la page : sur le web, les dégradés sont communs à tout l'écran. */}
                  {item === 'custom' && !creation ? <Icon name="add" color="#FFE9B8" size={34} /> : <CityScene {...pageSky(page)} scene={item} scale={TILE / W} />}
                </View>
                <Text numberOfLines={2} style={{ fontSize: 13, lineHeight: 18, marginTop: 4, textAlign: 'center', color: on ? c.accent : c.ink }}>{label}</Text>
              </Pressable>
            );
          }} />

        <Text style={[s.heading, align, { color: c.ink }]}>{t('nextFeasts')}</Text>
        <View style={[s.card, { backgroundColor: c.card }]}>
          {feastsBetween(now, now + 355).map((f) => (
            <View key={f.day} style={[s.feast, row]}>
              <View style={{ flex: 1 }}>
                <Text style={[s.name, align, { color: c.ink }]}>{FEAST_NAMES[lang][f.id]}</Text>
                <Text style={[s.small, align, { color: c.soft }]}>{civil(f.day, lang, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</Text>
              </View>
              <Text style={{ fontSize: 14, color: c.accent, fontWeight: '600' }}>{left(f.day - now)}</Text>
            </View>
          ))}
        </View>
        <Text style={[s.small, align, { color: c.soft, alignSelf: 'stretch' }]}>{t('moonNote')}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  page: { padding: 16, gap: 14, alignItems: 'center', width: '100%', maxWidth: 732, alignSelf: 'center' },
  chips: { flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  chip: { minHeight: 44, justifyContent: 'center', borderWidth: 1, borderRadius: 22, paddingHorizontal: 14 },
  pager: { alignSelf: 'stretch', alignItems: 'center' },
  arrow: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 18, lineHeight: 26, fontWeight: '600', textAlign: 'center' },
  small: { fontSize: 14, lineHeight: 20 },
  actions: { alignSelf: 'stretch', gap: 10 },
  heading: { alignSelf: 'stretch', fontSize: 18, lineHeight: 26, fontWeight: '600', marginTop: 8 },
  strip: { alignSelf: 'stretch', flexGrow: 0 },
  tile: { width: TILE, height: TILE * (H / W), borderRadius: 12, overflow: 'hidden', backgroundColor: NIGHT[0], alignItems: 'center', justifyContent: 'center' },
  card: { alignSelf: 'stretch', borderRadius: 24, paddingHorizontal: 18, paddingVertical: 8 },
  feast: { alignItems: 'center', gap: 12, paddingVertical: 9 },
  name: { fontSize: 16, lineHeight: 22, fontWeight: '600' },
});
