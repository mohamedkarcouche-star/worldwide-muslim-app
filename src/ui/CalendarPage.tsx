import type { Ref } from 'react';
import { StyleSheet, Text, View, type HostInstance } from 'react-native';
import { civil, FEAST_NAMES, HIJRI_MONTHS } from '../lib/calendarNames';
import { dateOf, feastOn, feastsBetween, hijriOf, isEid, isWhiteDay, monthsOf, type FeastId, type Year } from '../lib/hijri';
import type { UiLang } from '../lib/i18n';
import type { SceneId } from '../lib/scenes';
import { useSettings } from '../lib/settings';
import { roughTimes } from '../lib/sky';
import { CityScene } from './CityScene';
import { QrCode } from './QrCode';
import { H, range, W } from './sceneKit';
import { DISPLAY, EMERALD, GARNET, GOLD, NIGHT } from './theme';

/** Page A4 paysage : 1018 × 720 à l'écran, 200 points par pouce sur le papier. */
export const SHEET = { width: 1018, height: 720, print: { width: 2338, height: 1654 } };
export const PAGES = 13;
const ART = Math.round(SHEET.height * (W / H));
const PAD = 24;
const CELL = Math.floor((SHEET.width - ART - PAD * 2) / 7);
const INK = '#1C1336', SOFT = '#5D5478', PAPER = '#FFFDF7', TILE = '#F4EEDF', FRIDAY = '#E2F0EA', FEAST = '#FBE3AE';

const NOON = new Date(2027, 5, 1);
const TIMES = roughTimes(NOON);
/** Le ciel change de page en page : matin, coucher, nuit, lever. */
const minuteAt = (h: number, m: number) => Math.floor(new Date(2027, 5, 1, h, m).getTime() / 60_000);
const SKIES = [minuteAt(18, 36), minuteAt(10, 0), minuteAt(21, 30), minuteAt(7, 30)];
export const pageSky = (page: number) => ({ minute: SKIES[page % SKIES.length], times: TIMES, active: false, still: true });

export const yearTitle = ({ kind, year }: Year, t: ReturnType<typeof useSettings>['t']) => (kind === 'hijri' ? t('hijriYear', { y: year }) : String(year));
const capital = (text: string, lang: UiLang) => text.charAt(0).toLocaleUpperCase(lang) + text.slice(1);

function headings(year: Year, start: number, length: number, lang: UiLang) {
  const a = hijriOf(start), b = hijriOf(start + length - 1);
  const hijri = !a || !b ? '' : a.month === b.month ? `${HIJRI_MONTHS[lang][a.month - 1]} ${a.year}`
    : `${HIJRI_MONTHS[lang][a.month - 1]}${a.year === b.year ? '' : ` ${a.year}`} – ${HIJRI_MONTHS[lang][b.month - 1]} ${b.year}`;
  const [x, y] = [civil(start, lang, { month: 'long', year: 'numeric' }), civil(start + length - 1, lang, { month: 'long', year: 'numeric' })];
  const solar = capital(x === y ? x : `${x} – ${y}`, lang);
  return year.kind === 'hijri' ? [hijri, solar] : [solar, hijri];
}
export const pageTitle = (year: Year, page: number, lang: UiLang, t: ReturnType<typeof useSettings>['t']) => {
  if (!page) return yearTitle(year, t);
  const m = monthsOf(year)[page - 1];
  return headings(year, m.start, m.length, lang)[0];
};

function Line({ id, day, side, wide }: { id: FeastId; day: number; side: 'left' | 'right'; wide?: boolean }) {
  const { settings: { lang } } = useSettings();
  const h = hijriOf(day);
  const color = isEid(id) ? GARNET : INK;
  const row = side === 'right' ? 'row-reverse' : 'row';
  return (
    <View style={{ flexDirection: row, height: wide ? 31 : 22, alignItems: 'center', gap: 10 }}>
      <Text numberOfLines={1} style={{ width: wide ? 168 : 84, fontSize: wide ? 14 : 13, lineHeight: 20, fontWeight: '700', color, textAlign: side }}>
        {civil(day, lang, wide ? { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' } : { weekday: 'short', day: 'numeric' })}
      </Text>
      <Text numberOfLines={1} style={{ flex: 1, fontSize: wide ? 14 : 13, lineHeight: 20, fontWeight: isEid(id) ? '700' : '400', color, textAlign: side }}>
        {FEAST_NAMES[lang][id]}
      </Text>
      {!wide && h && <Text numberOfLines={1} style={{ width: 150, fontSize: 12, lineHeight: 20, color: SOFT, textAlign: side === 'left' ? 'right' : 'left' }}>{`${h.day} ${HIJRI_MONTHS[lang][h.month - 1]}`}</Text>}
    </View>
  );
}

function MonthSide({ year, page }: { year: Year; page: number }) {
  const { settings: { lang }, t, rtl } = useSettings();
  const side = rtl ? 'right' : 'left';
  const row = { flexDirection: rtl ? 'row-reverse' : 'row' } as const;
  const { start, length } = monthsOf(year)[page - 1];
  const [title, subtitle] = headings(year, start, length, lang);
  const firstWeekday = lang === 'ar' ? 0 : 1;
  const lead = (dateOf(start).getUTCDay() - firstWeekday + 7) % 7;
  const weeks = Math.ceil((lead + length) / 7);
  const height = weeks > 5 ? 70 : 84; // la place d'écrire dans les cases
  const white = range(length).some((i) => isWhiteDay(hijriOf(start + i)));
  return (
    <>
      <Text numberOfLines={1} style={{ fontFamily: DISPLAY, fontSize: 32, lineHeight: 46, color: INK, textAlign: side }}>{title}</Text>
      <Text numberOfLines={1} style={{ fontSize: 17, lineHeight: 24, color: EMERALD, fontWeight: '600', textAlign: side }}>{subtitle}</Text>
      <View style={{ height: 2, backgroundColor: GOLD, marginTop: 8, marginBottom: 8 }} />
      <View style={row}>
        {range(7).map((i) => (
          <Text key={i} numberOfLines={1} style={{ width: CELL, fontSize: 12, lineHeight: 20, color: (i + firstWeekday) % 7 === 5 ? EMERALD : SOFT, fontWeight: '600', textAlign: 'center' }}>
            {civil(lang === 'ar' ? 3 + i : 4 + i, lang, { weekday: 'short' })}
          </Text>
        ))}
      </View>
      {range(weeks).map((w) => (
        <View key={w} style={[row, { height }]}>
          {range(7).map((i) => {
            const n = w * 7 + i - lead;
            if (n < 0 || n >= length) return <View key={i} style={{ width: CELL }} />;
            const day = start + n;
            const h = hijriOf(day);
            const feast = feastOn(h);
            const eid = feast && isEid(feast);
            const friday = dateOf(day).getUTCDay() === 5;
            const solar = dateOf(day).getUTCDate();
            const [big, small] = year.kind === 'hijri' ? [n + 1, solar === 1 ? civil(day, lang, { day: 'numeric', month: 'short' }) : solar] : [solar, h?.day ?? ''];
            return (
              <View key={i} style={{ width: CELL, height, padding: 2 }}>
                <View style={{ flex: 1, backgroundColor: eid ? GARNET : feast ? FEAST : friday ? FRIDAY : TILE }}>
                  <Text numberOfLines={1} style={{ fontSize: 22, lineHeight: 30, marginTop: 2, fontWeight: '600', color: eid ? '#fff' : INK, textAlign: 'center' }}>{big}</Text>
                  <Text numberOfLines={1} style={{ fontSize: 12, lineHeight: 16, color: eid ? '#fff' : EMERALD, fontWeight: '600', textAlign: 'center' }}>{small}</Text>
                  {isWhiteDay(h) && !eid && <View style={[s.diamond, { right: 6, top: 6 }]} />}
                </View>
              </View>
            );
          })}
        </View>
      ))}
      <View style={{ height: 10 }} />
      {feastsBetween(start, start + length).map((f) => <Line key={f.day} {...f} side={side} />)}
      {white && (
        <View style={[row, { height: 22, alignItems: 'center', gap: 8 }]}>
          <View style={{ width: 12, height: 12 }}><View style={[s.diamond, { left: 2, top: 2 }]} /></View>
          <Text numberOfLines={1} style={{ flex: 1, fontSize: 12, lineHeight: 20, color: SOFT, textAlign: side }}>{`${t('whiteDays')} (13, 14, 15)`}</Text>
        </View>
      )}
      <View style={{ flex: 1 }} />
      <Text numberOfLines={1} style={{ fontSize: 11, lineHeight: 16, color: SOFT, textAlign: side }}>Worldwide Muslim App</Text>
    </>
  );
}

function Cover({ year }: { year: Year }) {
  const { settings: { lang }, t, rtl } = useSettings();
  const side = rtl ? 'right' : 'left';
  const months = monthsOf(year);
  const [first, last] = [months[0].start, months[11].start + months[11].length];
  const [a, b] = [hijriOf(first), hijriOf(last - 1)];
  const other = year.kind === 'hijri' ? `${dateOf(first).getUTCFullYear()} – ${dateOf(last - 1).getUTCFullYear()}` : a && b ? t('hijriYear', { y: `${a.year} – ${b.year}` }) : '';
  const notes = t('moonNote').split(/(?<=\.) /);
  return (
    <>
      <Text numberOfLines={1} style={{ fontSize: 20, lineHeight: 30, color: EMERALD, fontWeight: '600', textAlign: side }}>{t('calendar')}</Text>
      <Text numberOfLines={1} style={{ fontFamily: DISPLAY, fontSize: year.kind === 'hijri' ? 46 : 68, lineHeight: 84, color: INK, textAlign: side }}>{yearTitle(year, t)}</Text>
      <Text numberOfLines={1} style={{ fontSize: 18, lineHeight: 26, color: SOFT, textAlign: side }}>{other}</Text>
      <View style={{ height: 2, backgroundColor: GOLD, marginTop: 10, marginBottom: 10 }} />
      {feastsBetween(first, last).map((f) => <Line key={f.day} {...f} side={side} wide />)}
      <View style={{ flex: 1 }} />
      {notes.map((n) => <Text key={n} numberOfLines={1} style={{ fontSize: 11, lineHeight: 17, color: SOFT, textAlign: side }}>{n}</Text>)}
      <View style={{ height: 12 }} />
      <View style={{ flexDirection: rtl ? 'row-reverse' : 'row', alignItems: 'center', gap: 14 }}>
        <QrCode size={78} />
        <View style={{ flex: 1 }}>
          <Text numberOfLines={1} style={{ fontFamily: DISPLAY, fontSize: 20, lineHeight: 30, color: INK, textAlign: side }}>Worldwide Muslim App</Text>
          <Text numberOfLines={1} style={{ fontSize: 13, lineHeight: 20, color: SOFT, textAlign: side }}>{t('tagline')}</Text>
        </View>
      </View>
    </>
  );
}

/** Une page du calendrier : 0 = couverture, 1 à 12 = mois. Textes d'une seule ligne et aplats : voir capture.web.ts. */
export function CalendarPage({ ref, year, page, scene }: { ref?: Ref<HostInstance>; year: Year; page: number; scene: SceneId }) {
  const { rtl } = useSettings();
  return (
    <View ref={ref} collapsable={false} style={[s.sheet, { flexDirection: rtl ? 'row-reverse' : 'row' }]}>
      <View style={s.art}><CityScene scene={scene} {...pageSky(page)} scale={ART / W} /></View>
      <View style={s.side}>{page ? <MonthSide year={year} page={page} /> : <Cover year={year} />}</View>
    </View>
  );
}
const s = StyleSheet.create({
  sheet: { width: SHEET.width, height: SHEET.height, backgroundColor: PAPER, overflow: 'hidden' },
  art: { width: ART, height: SHEET.height, backgroundColor: NIGHT[0], overflow: 'hidden' },
  side: { flex: 1, paddingHorizontal: PAD, paddingTop: 20, paddingBottom: 18 },
  diamond: { position: 'absolute', width: 7, height: 7, backgroundColor: GOLD, transform: [{ rotate: '45deg' }] },
});
