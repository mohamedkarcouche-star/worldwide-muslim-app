// Construit src/data/hadith à partir de github.com/fawazahmed0/hadith-api (version figée).
// Usage : npm run build:hadith [-- dossier contenant déjà les fichiers ara-bukhari.json, etc.]
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const COMMIT = 'df57907be35291c91ad6a6691180e22ca9920784';
const local = process.argv[2];
const get = async (name) => {
  if (local) return JSON.parse(readFileSync(join(local, `${name}.json`), 'utf8'));
  const r = await fetch(`https://raw.githubusercontent.com/fawazahmed0/hadith-api/${COMMIT}/editions/${name}.json`);
  if (!r.ok) throw new Error(`${name}: HTTP ${r.status}`);
  return r.json();
};
// Hadiths à la limite de deux livres, ou classés par la source dans un livre éloigné de leur place dans le recueil.
const BOOK = {
  bukhari: { 521: 9, 2384: 42, 2516: 48, 2711: 54, 3156: 58, 4978: 66 },
  muslim: { 3: 0, 4: 0, 15: 0, 384: 1, 388: 1, 4968: 33, 4969: 33, 4970: 33, 4971: 33, 5112: 35, 5113: 35, 5114: 35, 5115: 35, 5885: 41, 5886: 41 },
};
// Marques de direction invisibles et espaces parasites ; les lettres et les voyelles ne changent pas.
const clean = (s) => s.replace(/[\u200e\u200f]/g, '').replace(/\s+/g, ' ').replace(/ ([.،؛])/g, '$1').trim();
const letter = (n) => (n > 26 ? String.fromCharCode(96 + Math.floor((n - 1) / 26)) : '') + String.fromCharCode(97 + ((n - 1) % 26));
/** 8.01 -> 8a : notation usuelle des numéros de 'Abd al-Baqi. */
const usual = (a) => { const [n, d] = String(a).split('.'); return d ? n + letter(Number(d)) : n; };

for (const id of ['bukhari', 'muslim']) {
  const [ar, en, fr] = await Promise.all(['ara', 'eng', 'fra'].map((l) => get(`${l}-${id}`)));
  const by = (d) => new Map(d.hadiths.map((h) => [h.hadithnumber, h.text]));
  const [enBy, frBy] = [by(en), by(fr)];
  const rows = ar.hadiths.toSorted((a, b) => a.hadithnumber - b.hadithnumber);
  const books = Object.entries(ar.metadata.sections).map(([k, name]) => ({ id: Number(k), en: (name || '').replace(/`/g, 'ʿ').replace(/^The Book (of |on |Concerning |Pertaining to )(the |The )?/, '').trim(), n: [], ref: [] }));
  const text = { ar: books.map(() => []), en: books.map(() => []), fr: books.map(() => []) };
  let previous = 0;
  for (const h of rows) {
    const n = h.hadithnumber;
    const b = BOOK[id][n] ?? (h.reference.book || previous);
    if (b < previous) throw new Error(`${id} ${n}: livre ${b} après ${previous}`);
    previous = b;
    if (!h.text.trim()) continue; // sans texte arabe, la traduction n'est pas vérifiable
    books[b].n.push(Number.isInteger(n) ? n : Math.floor(n) + letter(Math.round((n % 1) * 10)));
    if (id === 'muslim') books[b].ref.push(h.arabicnumber ? usual(h.arabicnumber) : '');
    text.ar[b].push(clean(h.text));
    text.en[b].push(clean(enBy.get(n) ?? ''));
    text.fr[b].push(clean(frBy.get(n) ?? ''));
  }
  const keep = books.filter((b) => b.n.length);
  const dir = new URL(`../src/data/hadith/${id}/`, import.meta.url);
  mkdirSync(dir, { recursive: true });
  writeFileSync(new URL('index.json', dir), JSON.stringify(keep));
  for (const l of ['ar', 'en', 'fr']) writeFileSync(new URL(`${l}.json`, dir), JSON.stringify(keep.map((b) => text[l][b.id])));
  console.log(id, keep.length, 'livres,', keep.reduce((s, b) => s + b.n.length, 0), 'hadiths, sans français :', text.fr.flat().filter((t) => !t).length, 'sans anglais :', text.en.flat().filter((t) => !t).length);
}
