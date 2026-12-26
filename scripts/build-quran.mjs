// Découpe quran-json en fichiers compacts : texte arabe, index, et un fichier par traduction.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const src = new URL('../node_modules/quran-json/dist/', import.meta.url);
const out = new URL('../src/data/quran/', import.meta.url);
const langs = ['fr', 'en', 'es', 'tr', 'id', 'ur', 'ru', 'bn', 'zh', 'sv'];
const read = (f) => JSON.parse(readFileSync(new URL(f, src), 'utf8'));
mkdirSync(out, { recursive: true });
const write = (f, d) => writeFileSync(new URL(f, out), JSON.stringify(d));
const ar = read('quran.json');
const index = ar.map((s) => ({ id: s.id, name: s.name, latin: s.transliteration, type: s.type, count: s.verses.length, names: {} }));
for (const l of langs) {
  const q = read(`quran_${l}.json`);
  q.forEach((s, i) => {
    if (s.id !== ar[i].id || s.verses.length !== ar[i].verses.length) throw new Error(`${l}: sourate ${s.id} incohérente`);
    index[i].names[l] = s.translation;
  });
  write(`${l}.json`, q.map((s) => s.verses.map((v) => v.translation)));
}
// La source note les tanwin « ouverts » avec d'anciens signes détournés (convention du Complexe du Roi Fahd).
// On les remplace par les caractères Unicode dédiés, que la police affiche correctement. Aucune lettre ne change.
const OPEN_TANWIN = { '\u0657': '\u08F0', '\u065E': '\u08F1', '\u0656': '\u08F2' }; // fathatan, dammatan, kasratan
write('ar.json', ar.map((s) => s.verses.map((v) => v.text.replace(/[\u0656\u0657\u065E]/g, (c) => OPEN_TANWIN[c]))));
write('index.json', index);
