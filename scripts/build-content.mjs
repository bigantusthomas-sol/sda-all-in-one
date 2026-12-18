// Normalises public-domain source files into the app's JSON content format.
// Usage: node scripts/build-content.mjs <dir-with-downloads>
// Expects: kjv.json, bbe.json (thiagobodruk/bible), asv.json (scrollmapper/bible_databases),
//          education.txt (Gutenberg #62102), gc.txt (Gutenberg #25833)
import fs from 'node:fs';
import path from 'node:path';

const src = process.argv[2];
if (!src) throw new Error('Pass the downloads directory');
const out = path.resolve('public/content');
fs.mkdirSync(out, { recursive: true });
const today = new Date().toISOString().slice(0, 10);

const read = (f) => fs.readFileSync(path.join(src, f), 'utf8').replace(/^\uFEFF/, '');
const clean = (s) => s.replace(/[{}]/g, '').replace(/\s+/g, ' ').replace(/ ([,;:.?!])/g, '$1').trim();

// ---------- Bible ----------
function writeBible(id, name, year, books, source) {
  if (books.length !== 66) throw new Error(`${id}: expected 66 books, got ${books.length}`);
  const data = {
    meta: {
      id, name, year, source, contentType: 'bible', edition: name,
      importedOn: today, rights: 'public-domain', offline: true,
    },
    books: books.map((b) => b.map((ch) => ch.map(clean))),
  };
  fs.writeFileSync(path.join(out, `bible-${id}.json`), JSON.stringify(data));
  const verses = data.books.flat(2).length;
  console.log(`bible-${id}: ${verses} verses`);
}

const kjv = JSON.parse(read('kjv.json'));
writeBible('kjv', 'King James Version', 1769, kjv.map((b) => b.chapters),
  'github.com/thiagobodruk/bible (en_kjv)');
const bbe = JSON.parse(read('bbe.json'));
writeBible('bbe', 'Bible in Basic English', 1965, bbe.map((b) => b.chapters),
  'github.com/thiagobodruk/bible (en_bbe)');
const asv = JSON.parse(read('asv.json'));
writeBible('asv', 'American Standard Version', 1901,
  asv.books.map((b) => b.chapters.map((c) => c.verses.map((v) => v.text))),
  'github.com/scrollmapper/bible_databases (ASV)');

// ---------- Ellen G. White ----------
function paragraphs(lines) {
  const paras = [];
  let buf = [];
  const flush = () => {
    const t = buf.join(' ').replace(/\s+/g, ' ').trim();
    buf = [];
    if (!t) return;
    if (/^\[Illustration/.test(t)) return;
    const side = t.match(/^\[Sidenote: _?(.+?)_?\]$/);
    if (side) { paras.push({ h: side[1].replace(/_/g, '') }); return; }
    paras.push({ p: t.replace(/\[\d+\]/g, '').replace(/\(\d+\)/g, '').replace(/_/g, '') });
  };
  for (const l of lines) {
    if (l.trim() === '') flush(); else buf.push(l.trim());
  }
  flush();
  return paras;
}

function writeEgw(id, title, year, gutenberg, chapters) {
  const data = {
    meta: {
      id, title, author: 'Ellen G. White', year, contentType: 'egw-book',
      edition: `${year} edition`, source: `Project Gutenberg eBook #${gutenberg}`,
      importedOn: today, rights: 'public-domain', offline: true,
    },
    chapters,
  };
  fs.writeFileSync(path.join(out, `egw-${id}.json`), JSON.stringify(data));
  console.log(`egw-${id}: ${chapters.length} chapters, ${chapters.reduce((n, c) => n + c.paras.length, 0)} blocks`);
}

// Education: chapter titles come from the contents list; body headings are centred "_Title_" lines.
{
  const lines = read('education.txt').split(/\r?\n/);
  const end = lines.findIndex((l) => /_SCRIPTURAL INDEX_|^\s*_?SCRIPTURAL INDEX/.test(l) && lines.indexOf(l) > 300);
  const contentsEnd = lines.findIndex((l) => /_GENERAL INDEX_/.test(l));
  const titles = [];
  for (let i = 0; i < contentsEnd; i++) {
    const m = lines[i].match(/^\s{5}_(.+?)_\s+_\d+_$/);
    if (m) titles.push(m[1]);
  }
  const starts = [];
  let from = contentsEnd + 1;
  for (const t of titles) {
    const idx = lines.findIndex((l, i) => i >= from && l.trim() === `_${t}_`);
    if (idx < 0) throw new Error(`Education: heading not found: ${t}`);
    starts.push(idx);
    from = idx + 1;
  }
  let stop = lines.findIndex((l, i) => i > starts[starts.length - 1] && /SCRIPTURAL INDEX/.test(l));
  if (stop < 0) stop = end;
  const chapters = titles.map((t, k) => {
    const body = lines.slice(starts[k] + 1, k + 1 < starts.length ? starts[k + 1] : stop)
      // drop section headers like "_THE MASTER TEACHER_" and epigraph quote blocks in caps
      .filter((l) => !/^\s*_[A-Z\- ’']+_\s*$/.test(l));
    const paras = paragraphs(body).filter((p) => !(p.p && /^[“"A-Z ,;’'.!?—-]+$/.test(p.p) && p.p.length < 200 && p.p === p.p.toUpperCase()));
    return { title: t, paras };
  });
  writeEgw('ed', 'Education', 1903, 62102, chapters);
}

// The Great Controversy: "12. THE FRENCH REFORMATION." headings in the body, before APPENDIX.
{
  const lines = read('gc.txt').split(/\r?\n/);
  const appendix = lines.findIndex((l, i) => i > 400 && /^APPENDIX\.?$/.test(l.trim()));
  const heads = [];
  for (let i = 400; i < appendix; i++) {
    const m = lines[i].match(/^(\d+)\. ([“”A-Z’'\- ,?!.]+?)\.?”?$/);
    if (m && Number(m[1]) === heads.length + 1) heads.push({ i, n: Number(m[1]), raw: m[2] });
  }
  const titleCase = (s) => s.toLowerCase().replace(/(^|[\s-])([a-z])/g, (a, b, c) => b + c.toUpperCase())
    .replace(/\b(Of|And|The|In|From|To|A|Between)\b/g, (w, _, off) => (off === 0 ? w : w.toLowerCase()));
  const chapters = heads.map((h, k) => ({
    title: titleCase(h.raw.replace(/[.“”]/g, '')),
    paras: paragraphs(lines.slice(h.i + 1, k + 1 < heads.length ? heads[k + 1].i : appendix)),
  }));
  writeEgw('gc', 'The Great Controversy', 1911, 25833, chapters);
}
