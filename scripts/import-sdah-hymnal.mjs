// Builds src/content/hymnal-sdah.json: the Seventh-day Adventist Hymnal (1985) numbering, 1 to 695,
// from the Advent Hymnals transcription (github.com/adventHymnals/seventh-day-adventist-hymnal-v4).
// Words are kept ONLY for texts shown to be public domain: printed in Christ in Song (1908) or an
// earlier Advent hymnal, or in the hand-checked list below. Every other hymn keeps number, title and
// first line only, because the 1985 hymnal still holds copyrighted texts.
// Usage: node scripts/import-sdah-hymnal.mjs <sdah-v4 dir> src/content/hymnal-cis.json [older hymnal dirs...]
import fs from 'node:fs'; import path from 'node:path';
// Hand-checked public-domain texts (author died, or text published, before 1931).
const CHECKED = {
  1: 'Joachim Neander, tr. Catherine Winkworth (1863)', 2: 'Francis of Assisi, tr. William H. Draper (1919)',
  5: 'Joachim Neander, tr. Robert Bridges (1899)', 9: 'George Herbert (1633)', 10: 'Christian H. Bateman (1843)',
  12: 'Henry van Dyke (1907)', 16: 'William Kethe (1561)', 19: 'Scottish Psalter (1650)', 20: 'Henry W. Baker (1875)',
  21: 'Walter Chalmers Smith (1867)', 27: 'Edward H. Plumptre (1865)', 29: 'Johann J. Schütz, tr. Frances E. Cox (1864)',
  100: 'Thomas O. Chisholm (1923)',
};
const [sdahDir, cisJson, ...older] = process.argv.slice(2);
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.md') && e.name !== 'index.md' ? [path.join(d, e.name)] : []);
const clean = (s) => s.replace(/\s+/g, ' ').replace(/\s+([,;:.!?])/g, '$1').trim();
function parse(md, book) {
  const fm = md.match(/title:\s*\|?\s*\n?\s*(\d+)\.\s*(.+?)\s*-\s*/); if (!fm) return null;
  const body = (md.match(/```txt\s*\n([\s\S]*?)```/) || [])[1] || '';
  const blocks = body.replace(/\r/g, '').split(/\n\s*\n/).map((b) => b.split('\n').map((l) => l.trim()).filter(Boolean)).filter((b) => b.length);
  const verses = []; let refrain;
  for (const b of blocks) {
    let lines = b.map((l) => l.replace(/\s*\[(Refrain|Chorus)\]\s*$/i, ''));
    if (/^(refrain|chorus)\s*:?$/i.test(lines[0])) { if (!refrain) refrain = lines.slice(1).map(clean).filter(Boolean); continue; }
    if (/^\d+\.?$/.test(lines[0])) lines = lines.slice(1); else if (/^\d+\.\s+\S/.test(lines[0])) lines[0] = lines[0].replace(/^\d+\.\s+/, '');
    lines = lines.map(clean).filter(Boolean); if (lines.length) verses.push(lines);
  }
  return { n: Number(fm[1]), t: fm[2].trim(), v: verses, ...(refrain?.length ? { r: refrain } : {}) };
}
const key = (s) => (s || '').toLowerCase().replace(/[’'`]/g, '').replace(/[^a-z ]+/g, ' ').replace(/\b(o|oh)\b/g, '').replace(/\s+/g, ' ').trim();
const k5 = (s) => key(s).split(' ').slice(0, 5).join(' ');
const sdah = walk(sdahDir).map((f) => parse(fs.readFileSync(f, 'utf8'))).filter(Boolean).sort((a, b) => a.n - b.n);
const old = new Map(); // first-line key -> source
const titles = new Map();
const cisAuthor = new Map();
for (const h of JSON.parse(fs.readFileSync(cisJson, 'utf8'))) { if (h.a) cisAuthor.set(`Christ in Song ${h.n}`, h.a); if (h.v[0]) old.set(k5(h.v[0][0]), `Christ in Song ${h.n}`); titles.set(key(h.t), `Christ in Song ${h.n}`); }
for (const dir of older) for (const f of walk(dir)) { const h = parse(fs.readFileSync(f, 'utf8')); if (h?.v[0]) { const src = `${path.basename(dir).replace(/-v4$/, '')} ${h.n}`; if (!old.has(k5(h.v[0][0]))) old.set(k5(h.v[0][0]), src); } }
const seen = new Set(); const out = [];
for (const h of sdah) {
  if (seen.has(h.n)) continue; seen.add(h.n);
  const first = h.v[0]?.[0] ?? '';
  const src = CHECKED[h.n] ?? old.get(k5(first)) ?? titles.get(key(h.t));
  const FIX = { 23: 'Now the Joyful Bells A-ring', 438: 'You Will See Your Lord A-coming' }; // file names cut at the hyphen
  const t = FIX[h.n] ?? h.t.replace(/^\d+\s+/, '');
  const a = CHECKED[h.n] ? CHECKED[h.n].replace(/\s*\(\d+\)$/, '') : cisAuthor.get(src);
  out.push(src ? { n: h.n, t, f: first, v: h.v, ...(h.r ? { r: h.r } : {}), s: src, ...(a ? { a } : {}) } : { n: h.n, t, f: first });
}
const nums = new Set(out.map((h) => h.n)); const miss = []; for (let i = 1; i <= 695; i++) if (!nums.has(i)) miss.push(i);
fs.writeFileSync(path.resolve('src/content/hymnal-sdah.json'), JSON.stringify(out));
console.log('sdah hymns', out.length, 'missing numbers', miss.length, miss.slice(0, 30));
console.log('with public-domain words', out.filter((h) => h.v).length);
for (const n of [1, 12, 23, 86, 100, 108, 130, 200, 300, 462, 500, 600, 695]) { const h = out.find((x) => x.n === n); console.log(n, h ? `${h.t} | ${h.s ?? 'title only'}` : 'MISSING'); }
