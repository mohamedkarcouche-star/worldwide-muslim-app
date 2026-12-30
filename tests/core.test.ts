import { coverage, dipOf, follow, headingFrom, headingOf, magnetBias, magnetism, minus, shortest, trusted, type Vec } from '../src/lib/heading.ts';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { publishUrl, readAnnouncement } from '../src/lib/announcement.ts';
import { parseClock, tuningFrom } from '../src/lib/tuning.ts';
import { FEAST_NAMES, HIJRI_MONTHS } from '../src/lib/calendarNames.ts';
import { dateOf, dayOf, FEASTS, feastsBetween, FIRST_YEAR, hijriMonth, hijriOf, isWhiteDay, LAST_YEAR, monthsOf, yearsFrom } from '../src/lib/hijri.ts';
import { pdfOf } from '../src/lib/pdf.ts';
import { knownScene, SCENES, sceneOfDay } from '../src/lib/scenes.ts';
import { placeName } from '../src/lib/placeName.ts';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { ALERT_PRAYERS, migrateAlerts, upcomingAlerts, type AlertSounds } from '../src/lib/alerts.ts';
import { CITIES } from '../src/lib/cities.ts';
import { STRINGS } from '../src/lib/i18n.ts';
import { BOOK_NAMES } from '../src/lib/hadithNames.ts';
import { angleDelta, distanceToKaabaKm, getSchedule, METHODS, minutesFor, methodForCountry, PRAYERS, qiblaBearing, type MethodId } from '../src/lib/prayer.ts';
import { afterTrack, firstTrack, trackUrl } from '../src/lib/reciters.ts';
import { roughTimes, sceneAt } from '../src/lib/sky.ts';
import { current, START, tap, undo, type Tasbeeh } from '../src/lib/tasbeeh.ts';
import { fold, matchers } from '../src/lib/text.ts';

const paris = { latitude: 48.8566, longitude: 2.3522, timeZone: 'Europe/Paris', method: 'france12' as const, hanafi: false };
const hm = (d: Date, timeZone: string) => d.toLocaleTimeString('fr', { hour: '2-digit', minute: '2-digit', timeZone });

test('qibla et distance', () => {
  assert.ok(Math.abs(qiblaBearing(48.8566, 2.3522) - 119) < 1);
  assert.ok(Math.abs(qiblaBearing(40.7128, -74.006) - 58.5) < 1);
  assert.ok(Math.abs(distanceToKaabaKm(48.8566, 2.3522) - 4495) < 30);
  assert.equal(angleDelta(10, 350), 20);
  assert.equal(angleDelta(350, 10), -20);
});

test('horaires ordonnés pour toutes les villes, méthodes et saisons', () => {
  for (const city of CITIES) for (const method of Object.keys(METHODS) as MethodId[]) for (const month of [0, 3, 5, 8, 11]) {
    const { today } = getSchedule({ ...city, method, hanafi: false }, new Date(Date.UTC(2026, month, 21, 12)));
    const times = PRAYERS.map((p) => today[p].getTime());
    assert.ok(times.every((x, i) => Number.isFinite(x) && (i === 0 || x > times[i - 1])), `${city.name} ${method} ${month}: ${times}`);
  }
});

test('horaires valides au-delà du cercle polaire', () => {
  for (const month of [5, 11]) {
    const { today } = getSchedule({ latitude: 69.65, longitude: 18.96, timeZone: 'Europe/Oslo', method: 'mwl', hanafi: false }, new Date(Date.UTC(2026, month, 21, 12)));
    for (const p of PRAYERS) assert.ok(Number.isFinite(today[p].getTime()));
  }
});

test('après isha, la prochaine prière est le fajr du lendemain', () => {
  const s = getSchedule(paris, new Date('2026-12-25T22:30:00Z'));
  assert.equal(s.next.name, 'fajr');
  assert.equal(s.next.time.toISOString().slice(0, 10), '2026-12-26');
  assert.equal(s.current, 'isha');
  const early = getSchedule(paris, new Date('2026-12-25T03:00:00Z'));
  assert.deepEqual([early.next.name, early.current], ['fajr', 'isha']);
});

test('le jour civil est celui du fuseau de la ville', () => {
  // 20 h UTC le 25 = déjà le 26 à Sydney
  const sydney = { ...CITIES.find((c) => c.name === 'Sydney')!, method: 'mwl' as const, hanafi: false };
  const s = getSchedule(sydney, new Date('2026-12-25T20:00:00Z'));
  assert.equal(s.today.dhuhr.toLocaleDateString('en-CA', { timeZone: 'Australia/Sydney' }), '2026-12-26');
  assert.match(hm(s.today.dhuhr, 'Australia/Sydney'), /^12:5|^13:0/);
});

test('méthode par pays', () => {
  assert.equal(methodForCountry('FR'), 'france15');
  assert.equal(methodForCountry('BR'), 'mwl');
  assert.equal(methodForCountry(null), 'mwl');
  assert.equal(methodForCountry(null, 'Europe/Paris'), 'france15');
  assert.equal(methodForCountry('BE', 'Europe/Paris'), 'mwl');
});

test('Coran complet : 114 sourates, 6236 versets, chaque traduction alignée', () => {
  const load = (f: string) => JSON.parse(readFileSync(new URL(`../src/data/quran/${f}.json`, import.meta.url), 'utf8')) as string[][];
  const ar = load('ar');
  assert.equal(ar.length, 114);
  assert.equal(ar.flat().length, 6236);
  assert.ok(!/[\u0656\u0657\u065E]/.test(ar.flat().join('')), 'tanwin non normalisés');
  assert.ok(ar[1][1].includes('هُد\u08F0ى') && ar[1][254].includes('سِنَة\u08F1'));
  for (const l of ['ar', 'fr', 'en', 'es', 'tr', 'id', 'ur', 'ru', 'bn', 'zh', 'sv']) {
    const q = load(l);
    assert.deepEqual(q.map((s) => s.length), ar.map((s) => s.length), l);
    assert.ok(q.flat().every((v) => v.trim()), `${l}: verset vide`);
  }
});

test('interface : variables présentes partout', () => {
  const vars = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();
  for (const [l, table] of Object.entries(STRINGS)) for (const [k, v] of Object.entries(table))
    assert.equal(vars(v), vars(STRINGS.fr[k as keyof typeof STRINGS.fr]), `${l}.${k}`);
});

test('hadiths : recueils complets, langues alignées, livres nommés', () => {
  const load = (f: string) => JSON.parse(readFileSync(new URL(`../src/data/hadith/${f}.json`, import.meta.url), 'utf8'));
  for (const [id, count, books, last] of [['bukhari', 7580, 97, 7563], ['muslim', 7360, 57, 7563]] as const) {
    const index = load(`${id}/index`) as { id: number; n: (number | string)[]; ref: string[] }[];
    const numbers = index.flatMap((b) => b.n);
    assert.deepEqual([index.length, numbers.length, new Set(numbers).size, numbers.at(-1)], [books, count, count, last]);
    assert.deepEqual([BOOK_NAMES[id].fr.length, BOOK_NAMES[id].ar.length], [books, books]);
    const flat = numbers.map((n) => parseInt(String(n), 10));
    assert.ok(flat.every((n, i) => i === 0 || n >= flat[i - 1]), `${id}: ordre`);
    for (const l of ['ar', 'fr', 'en']) assert.deepEqual((load(`${id}/${l}`) as string[][]).map((b) => b.length), index.map((b) => b.n.length));
    assert.ok((load(`${id}/ar`) as string[][]).flat().every(Boolean));
  }
  assert.equal((load('muslim/index') as { id: number; ref: string[] }[]).find((b) => b.id === 1)!.ref[0], '8a');
});

test('recherche : accents et voyelles arabes ignorés', () => {
  assert.equal(fold('Prière, À l’aube'), 'priere a l aube');
  assert.ok(fold('إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ').includes(fold('انما الاعمال بالنيات')));
});

test('recherche rapide : mêmes résultats que la comparaison simplifiée', () => {
  const load = (f: string) => (JSON.parse(readFileSync(new URL(`../src/data/hadith/bukhari/${f}.json`, import.meta.url), 'utf8')) as string[][]).flat();
  const cases: [string, string][] = [['ar', 'انما الاعمال بالنيات'], ['ar', 'رمضان'], ['ar', 'الصلاة'], ['fr', 'priere aube'], ['fr', 'Prophète'], ['en', 'fasting']];
  for (const [lang, query] of cases) {
    const words = fold(query).split(' ');
    const slow = load(lang).filter((x) => { const f = fold(x); return words.every((w) => f.includes(w)); }).length;
    const m = matchers(query);
    assert.equal(load(lang).filter((x) => m.every((r) => r.test(x))).length, slow, query);
    assert.ok(slow > 0, query);
  }
});

test('récitation : adresses des versets et basmala d’ouverture', () => {
  assert.equal(trackUrl('sudais', 2, 255), 'https://everyayah.com/data/Abdurrahmaan_As-Sudais_192kbps/002255.mp3');
  assert.ok(trackUrl('muaiqly', 18, 0).endsWith('/001001.mp3'));
  assert.deepEqual([1, 2, 9, 114].map(firstTrack), [1, 0, 1, 0]);
});

test('tasbeeh : 33, 33, 34 après la prière, puis nouvelle série', () => {
  const run = (t: Tasbeeh, n: number) => Array.from({ length: n }).reduce<Tasbeeh>((x) => tap(x), t);
  assert.deepEqual(current(run(START, 32)), { dhikr: 'subhanallah', done: 32, of: 33 });
  assert.deepEqual(current(run(START, 33)), { dhikr: 'alhamdulillah', done: 0, of: 33 });
  assert.deepEqual(current(run(START, 66)), { dhikr: 'allahuakbar', done: 0, of: 34 });
  assert.deepEqual(current(run(START, 100)), { dhikr: 'allahuakbar', done: 34, of: 34 });
  assert.deepEqual([run(START, 100).rounds, run(START, 101).count, run(START, 101).rounds], [1, 1, 1]);
  assert.deepEqual([undo(run(START, 100)).count, undo(run(START, 100)).rounds, undo(START).count], [99, 0, 0]);
  const free: Tasbeeh = { mode: 'istighfar', goal: 0, count: 0, rounds: 0 };
  assert.deepEqual([run(free, 500).count, run(free, 500).rounds], [500, 0]);
});

test('horaires : la progression va de 0 à 1 entre deux prières, y compris la nuit', () => {
  const at = (iso: string) => getSchedule(paris, new Date(iso)).progress;
  const night = ['2026-06-20T22:30:00Z', '2026-06-21T00:00:00Z', '2026-06-21T01:30:00Z'].map(at);
  assert.ok(night.every((p) => p >= 0 && p <= 1) && night[0] < night[1] && night[1] < night[2], String(night));
});

test('alertes : 12 jours dans l’ordre, sans doublon, prières choisies seulement', () => {
  const every: AlertSounds = Object.fromEntries(ALERT_PRAYERS.map((p) => [p, 'beep']));
  for (const [now, input] of [['2026-12-26T12:00:00Z', paris], ['2026-03-28T22:30:00Z', paris], ['2026-06-21T23:30:00Z', { ...paris, latitude: 59.91, longitude: 10.75, timeZone: 'Europe/Oslo' }], ['2026-01-01T09:00:00Z', { ...paris, latitude: 21.3, longitude: -157.86, timeZone: 'Pacific/Honolulu' }]] as const) {
    const at = new Date(now);
    const all = upcomingAlerts(input, at, every, 60);
    assert.equal(all.length, 60);
    assert.ok(all.every((a, i) => a.time > (i ? all[i - 1].time : at)), now);
    assert.deepEqual(ALERT_PRAYERS.map((p) => all.filter((a) => a.prayer === p).length), [12, 12, 12, 12, 12], now);
  }
  const two = upcomingAlerts(paris, new Date('2026-12-26T12:00:00Z'), { fajr: 'makkah', maghrib: 'beep', asr: 'off' }, 4);
  assert.deepEqual(two.map((a) => [a.prayer, a.sound]), [['maghrib', 'beep'], ['fajr', 'makkah'], ['maghrib', 'beep'], ['fajr', 'makkah']]);
  assert.deepEqual(upcomingAlerts(paris, new Date(), {}, 60), []);
});

test('alertes : anciens réglages conservés', () => {
  assert.deepEqual(migrateAlerts({ alertSound: 'madinah', alertPrayers: ['fajr', 'isha'] }), { fajr: 'madinah', isha: 'madinah' });
  assert.deepEqual([migrateAlerts({}), migrateAlerts({ alertSound: 'off', alertPrayers: ['fajr'] }), migrateAlerts({ alerts: { asr: 'beep' }, alertSound: 'makkah' })], [{}, {}, { asr: 'beep' }]);
});

test('répétition : chaque verset N fois, la basmala une seule fois', () => {
  const heard: number[] = [];
  for (let s = { verse: 0, pass: 1 }; s.verse <= 3; s = afterTrack(s.verse, s.pass, 3)) heard.push(s.verse);
  assert.deepEqual(heard, [0, 1, 1, 1, 2, 2, 2, 3, 3, 3]);
  assert.deepEqual(afterTrack(4, 4, 2), { verse: 5, pass: 1 }); // réglage baissé en cours d'écoute
});

test('ciel : soleil à gauche au lever, au zénith à dhuhr, à droite au coucher ; lune la nuit', () => {
  for (const input of [paris, { ...paris, latitude: 36.75, longitude: 3.06, timeZone: 'Africa/Algiers' }]) {
    const { today } = getSchedule(input, new Date('2026-12-27T10:00:00Z'));
    const at = (d: Date, min = 0) => sceneAt(new Date(d.getTime() + min * 60_000), today);
    assert.deepEqual([at(today.sunrise).body, at(today.sunrise).progress], ['sun', 0]);
    assert.equal(at(today.dhuhr).progress, 0.5);
    assert.ok(at(today.maghrib, -1).progress > 0.99 && at(today.maghrib, -1).body === 'sun');
    assert.deepEqual([at(today.maghrib).body, at(today.isha).stars, at(today.dhuhr).stars], ['moon', 1, 0]);
    assert.deepEqual([at(today.sunrise).sparkle, at(today.dhuhr).sparkle, at(today.maghrib).sparkle], [1, 0, 1]);
    let last = -1;
    for (let t = today.sunrise.getTime(); t < today.maghrib.getTime(); t += 300_000) { const p = sceneAt(new Date(t), today).progress; assert.ok(p > last); last = p; }
  }
  const midnight = new Date(2026, 5, 1, 0, 0);
  for (let m = 0; m < 1440; m += 10) {
    const s = sceneAt(new Date(midnight.getTime() + m * 60_000), roughTimes(midnight));
    assert.ok(s.progress >= 0 && s.progress <= 1 && Object.values(s.colors).every((c) => /^#[0-9a-f]{6}$/.test(c)), String(m));
  }
});

test('ville affichée au partage : jamais l\'adresse, rien si aucune ville proche', () => {
  assert.equal(placeName({ latitude: 48.84187, longitude: 2.35557 }), 'Paris');
  assert.equal(placeName({ latitude: 47.0, longitude: 3.0 }), '');
  assert.equal(placeName({ latitude: 47.0, longitude: 3.0, city: 'Nevers' }), 'Nevers');
  assert.equal(placeName(null), '');
  assert.ok(Math.abs(distanceToKaabaKm(48.8566, 2.3522) - 4495) < 40);
});

test('décors : une ville par jour, toutes distinctes, réglage inconnu ramené à Alger', () => {
  const noon = Math.floor(new Date(2026, 11, 27, 12).getTime() / 60_000);
  assert.equal(new Set(SCENES).size, 33);
  assert.equal(new Set(SCENES.map((_, i) => sceneOfDay(noon + i * 1440))).size, 33);
  assert.equal(sceneOfDay(noon), sceneOfDay(noon + 600));
  assert.deepEqual(['paris', 'custom', 'daily', 'atlantis', undefined].map(knownScene), ['paris', 'custom', 'daily', 'algiers', 'algiers']);
});

test('calendrier hégirien : table intégrée identique à Oumm al-Qura, fêtes 2027 connues', () => {
  const format = new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura-nu-latn', { year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'UTC' });
  const end = hijriMonth(LAST_YEAR, 12);
  for (let d = hijriMonth(FIRST_YEAR, 1).start; d < end.start + end.length; d++) {
    const p = Object.fromEntries(format.formatToParts(dateOf(d)).map((x) => [x.type, parseInt(x.value)]));
    assert.deepEqual(hijriOf(d), { year: p.year, month: p.month, day: p.day });
  }
  assert.equal(hijriOf(end.start + end.length), null);
  const found = Object.fromEntries(feastsBetween(dayOf(2027, 1, 1), dayOf(2028, 1, 1)).map((f) => [f.id, dateOf(f.day).toISOString().slice(5, 10)]));
  assert.deepEqual([found.ramadan, found.fitr, found.arafah, found.adha, found.newYear], ['02-08', '03-09', '05-15', '05-16', '06-06']);
  assert.deepEqual([isWhiteDay({ year: 1448, month: 12, day: 13 }), isWhiteDay({ year: 1448, month: 12, day: 14 }), isWhiteDay({ year: 1448, month: 9, day: 14 })], [false, true, false]);
});

test('calendrier : années proposées toujours complètes, noms dans les six langues', () => {
  assert.deepEqual(yearsFrom(dayOf(2026, 12, 28)).map((y) => y.year), [2027, 1449, 2028, 1450]);
  for (let d = dayOf(2026, 1, 1); d < dayOf(2045, 1, 1); d += 13) {
    const years = yearsFrom(d);
    assert.ok(years.length >= 2);
    for (const y of years) for (const m of monthsOf(y)) assert.ok(hijriOf(m.start) && hijriOf(m.start + m.length - 1), `${y.kind} ${y.year}`);
  }
  for (const lang of Object.keys(STRINGS) as (keyof typeof STRINGS)[]) {
    assert.equal(new Set(HIJRI_MONTHS[lang]).size, 12);
    assert.deepEqual(Object.keys(FEAST_NAMES[lang]), Object.keys(FEASTS));
  }
});

test('PDF : table des positions exacte', () => {
  const pdf = Buffer.from(pdfOf([1, 2].map((n) => ({ jpeg: new Uint8Array([255, 216, n]), width: 10, height: 7 })))).toString('latin1');
  const table = Number(/startxref\n(\d+)/.exec(pdf)![1]);
  assert.ok(pdf.slice(table).startsWith('xref\n0 9\n'));
  [...pdf.slice(table).matchAll(/(\d{10}) 00000 n/g)].forEach((m, i) => assert.ok(pdf.slice(Number(m[1])).startsWith(`${i + 1} 0 obj`)));
});

const mawaqit = JSON.parse(readFileSync(new URL('./mawaqit.json', import.meta.url), 'utf8')) as { city: string; latitude: number; longitude: number; timeZone: string; method: MethodId; days: Record<string, string[]> }[];
const clock = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

test('France : mêmes minutes que le calcul publié par MAWAQIT', () => {
  for (const { days, ...place } of mawaqit) for (const [day, times] of Object.entries(days)) {
    const found = minutesFor({ ...place, hanafi: false }, new Date(`${day}T12:00:00Z`));
    assert.deepEqual(PRAYERS.map((p) => clock(found[p])), times, `${place.city} ${place.method} ${day}`);
  }
});

test('caler sur une mosquée : degrés, minutes et école retrouvés, et valables les autres jours', () => {
  const base = { latitude: 48.8566, longitude: 2.3522, timeZone: 'Europe/Paris', method: 'france15' as const, hanafi: false };
  const day = new Date('2026-12-30T12:00:00Z');
  for (const real of [
    { fajr: 12, isha: 12, hanafi: false, adjust: { maghrib: 5 } }, { fajr: 18, isha: 17, hanafi: false, adjust: { dhuhr: 4, sunrise: -2 } },
    { fajr: 15, isha: 13, hanafi: true, adjust: { asr: 3 } }, { fajr: 15, isha: 15, hanafi: false, adjust: {} },
  ]) {
    const found = tuningFrom(base, day, minutesFor({ ...base, tuning: real }, day));
    assert.ok('tuning' in found);
    assert.deepEqual([found.tuning.fajr, found.tuning.isha, found.tuning.hanafi], [real.fajr, real.isha, real.hanafi]);
    for (const other of ['2027-03-21', '2027-06-21', '2027-09-10']) {
      const d = new Date(`${other}T12:00:00Z`);
      assert.deepEqual(minutesFor({ ...base, tuning: found.tuning }, d), minutesFor({ ...base, tuning: real }, d));
    }
  }
  const good = minutesFor(base, day);
  assert.deepEqual(tuningFrom(base, day, { ...good, dhuhr: good.dhuhr + 60 }), { wrong: ['dhuhr'] });
  assert.deepEqual(['6:42', '06h42', '0642', '6 42', '24:00', '12:60', 'midi', ''].map(parseClock), [402, 402, 402, 402, null, null, null, null]);
});

test('message de l\'administrateur : tout contenu douteux est refusé', () => {
  const good = { id: 4, text: { fr: 'Aïd moubarak' }, until: '2027-03-12', link: 'https://exemple.fr/aid?x=1' };
  assert.deepEqual(readAnnouncement(good, '2027-03-12'), good);
  for (const bad of [null, {}, [], 'x', { ...good, id: '4' }, { ...good, until: '2027-03-11' }, { ...good, until: 'zzzz' }, { ...good, text: 'x' }, { ...good, text: { fr: 'a'.repeat(301) } }, { ...good, text: { fr: {} } }]) {
    assert.equal(readAnnouncement(bad, '2027-03-12'), null);
  }
  for (const link of ['javascript:alert(1)', 'http://exemple.fr', 'https://a b.fr', 'https://user@exemple.fr', 'intent://x', 5]) assert.equal(readAnnouncement({ ...good, link }, '2027-03-12')!.link, undefined, String(link));
});

test('publication administrateur : le script du dépôt publie, refuse et retire', async () => {
  const yaml = readFileSync(new URL('../.github/workflows/admin.yml', import.meta.url), 'utf8');
  const script = /<<'SCRIPT'\n([\s\S]*?)\n\s*SCRIPT/.exec(yaml)![1].replace(/^ {10}/gm, '');
  const dir = mkdtempSync(join(tmpdir(), 'admin-'));
  let stored = '{}';
  const said: string[] = [];
  const server = createServer(async (req, res) => {
    let body = '';
    for await (const part of req) body += part;
    if (req.method === 'PUT') { const b = JSON.parse(body); assert.equal(b.branch, 'admin'); stored = Buffer.from(b.content, 'base64').toString(); }
    if (req.method === 'POST') said.push(JSON.parse(body).body);
    res.end(JSON.stringify(req.method === 'GET' ? { sha: 'x', content: Buffer.from(stored).toString('base64') } : {}));
  }).listen(0, '127.0.0.1');
  await once(server, 'listening');
  const run = async (action: string, number: number, body: string) => {
    writeFileSync(join(dir, 'event.json'), JSON.stringify({ action, issue: { number, body }, repository: { full_name: 'a/b' } }));
    const child = spawn(process.execPath, ['--input-type=module', '-e', script], { env: { GITHUB_EVENT_PATH: join(dir, 'event.json'), GITHUB_API_URL: `http://127.0.0.1:${(server.address() as { port: number }).port}`, GITHUB_TOKEN: 'x' }, stdio: 'ignore' });
    return (await once(child, 'exit'))[0];
  };
  const bodyOf = (content: Parameters<typeof publishUrl>[0]) => new URL(publishUrl(content)).searchParams.get('body')!;
  const message = { text: { fr: 'Prière `$(rm)` "Aïd" ${x}', ar: 'عيد مبارك' }, until: '2099-01-01', link: 'https://exemple.fr' };
  assert.equal(await run('opened', 7, bodyOf(message)), 0);
  assert.deepEqual(readAnnouncement(JSON.parse(stored), '2026-12-30'), { id: 7, ...message });
  assert.equal(await run('opened', 8, bodyOf({ ...message, link: 'javascript:alert(1)' })), 1);
  assert.equal(await run('opened', 8, 'bonjour'), 1);
  assert.equal(await run('closed', 3, ''), 0);
  assert.equal(JSON.parse(stored).id, 7);
  assert.equal(await run('closed', 7, ''), 0);
  assert.deepEqual(JSON.parse(stored), {});
  await run('opened', 9, bodyOf(message));
  assert.equal(await run('opened', 10, bodyOf({ clear: true })), 0);
  assert.deepEqual([JSON.parse(stored), said.length], [{}, 6]);
  server.close();
});

test('boussole : cap juste à plat, penché ou redressé, et lissage par le plus court chemin', () => {
  const rad = Math.PI / 180;
  for (const cap of [0, 45, 119, 180, 270, 359]) {
    for (const tilt of [0, 20, 45, 60, 75, 89, 100]) assert.ok(Math.abs(shortest(headingOf(-cap * rad, tilt * rad, 0), cap)) < 0.01, `${cap}/${tilt}`);
    // À plat, un téléphone penché sur le côté garde le cap de son bord supérieur.
    assert.ok(Math.abs(shortest(headingOf(-cap * rad, 10 * rad, 25 * rad), cap)) < 0.01);
  }
  // Passage à la verticale : bêta redescend et alpha saute de 180° dans la convention des capteurs, mais le cap ne bouge pas.
  assert.ok(Math.abs(shortest(headingOf(-(30 + 180) * rad, 85 * rad, Math.PI), 30)) < 0.01);
  assert.equal(shortest(350, 10), 20);
  assert.equal(shortest(10, 350), -20);
  let a = 350;
  for (let i = 0; i < 20; i++) a = follow(a, 10, 50, 110);
  assert.ok(Math.abs(shortest(a, 10)) < 0.5);
  const paris = magnetism(48.8566, 2.3522);
  assert.ok(paris.declination > 0 && paris.declination < 4 && paris.strength > 46 && paris.strength < 51);
assert.ok(paris.dip > 62 && paris.dip < 66);
});

test('réglage : retrouve le bon cap malgré un aimant, et refuse de mauvaises mesures', () => {
  const rad = Math.PI / 180;
  const normal = { strength: 47, dip: 61 };
  // Téléphone tourné de `cap`, puis penché de `tilt` ; on exprime le champ et la verticale dans son repère.
  const pose = (cap: number, tilt: number, roll = 0): [Vec, Vec] => {
    const see = (e: number, n: number, u: number): Vec => {
      const [sc, cc, st, ct, sr, cr] = [Math.sin(cap * rad), Math.cos(cap * rad), Math.sin(tilt * rad), Math.cos(tilt * rad), Math.sin(roll * rad), Math.cos(roll * rad)];
      const [x, y] = [e * cc - n * sc, e * sc + n * cc];
      const [y2, z2] = [y * ct + u * st, -y * st + u * ct];
      return [x * cr - z2 * sr, y2, x * sr + z2 * cr];
    };
    return [see(0, 47 * Math.cos(61 * rad), -47 * Math.sin(61 * rad)), see(0, 0, 1)];
  };
  for (const cap of [0, 35, 117, 200, 300]) for (const tilt of [0, 30, 60, 85]) {
    const [m, up] = pose(cap, tilt);
    assert.ok(Math.abs(shortest(headingFrom(m, up), cap)) < 0.01, `${cap}/${tilt}`);
    assert.ok(Math.abs(dipOf(m, up) - 61) < 0.01 && trusted(m, up, normal));
  }
  const magnet: Vec = [38, -25, 60];
  const noise = (i: number) => Math.sin(i * 12.9898) * 0.8;
  const points: Vec[] = [];
  for (let i = 0; i < 80; i++) { const [m] = pose(i * 37, i * 61, i * 23); points.push([m[0] + magnet[0] + noise(i), m[1] + magnet[1] + noise(i + 99), m[2] + magnet[2] + noise(i + 500)]); }
  assert.equal(coverage(points, 47), 1);
  const bias = magnetBias(points, 47)!;
  const [m, up] = pose(117, 10);
  const measured: Vec = [m[0] + magnet[0], m[1] + magnet[1], m[2] + magnet[2]];
  assert.ok(!trusted(measured, up, normal) && Math.abs(shortest(headingFrom(measured, up), 117)) > 20);
  assert.ok(trusted(minus(measured, bias), up, normal) && Math.abs(shortest(headingFrom(minus(measured, bias), up), 117)) < 2);
  // Téléphone resté à plat, ou mauvaise taille de sphère : pas de réglage.
  assert.ok(coverage(Array.from({ length: 60 }, (_, i) => pose(i * 6, 0)[0]), 47) < 0.3);
  assert.equal(magnetBias(points.map((p) => [p[0] * 2, p[1] * 2, p[2] * 2]), 47), null);
});
