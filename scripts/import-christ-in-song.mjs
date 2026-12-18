// Imports "Christ in Song" (F. E. Belden, 1908 revised edition, public domain) from the
// Advent Hymnals transcription (github.com/adventHymnals/christ-in-song-v4) into
// src/content/hymnal-cis.json.   Usage: node scripts/import-christ-in-song.mjs
import fs from 'node:fs';
import path from 'node:path';

const REPO = 'adventHymnals/christ-in-song-v4';
const RAW = `https://raw.githubusercontent.com/${REPO}/HEAD/`;

const tree = await (await fetch(`https://api.github.com/repos/${REPO}/git/trees/HEAD?recursive=1`)).json();
const files = tree.tree
  .map((x) => x.path)
  .filter((p) => /^\d\d\.\d{3}-\d{3}\/\d\d\.\d{3}-\d{3}\/\d\d\..+\.md$/.test(p));
console.log('hymn files:', files.length);

async function get(p, tries = 3) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(RAW + p.split('/').map(encodeURIComponent).join('/'));
      if (r.ok) return await r.text();
    } catch { /* retry */ }
    await new Promise((res) => setTimeout(res, 500 * (i + 1)));
  }
  throw new Error('failed ' + p);
}

const clean = (s) => s.replace(/\s+/g, ' ').replace(/\s+([,;:.!?])/g, '$1').trim();
const titleCase = (s) => s;

function parse(md) {
  const fm = md.match(/title:\s*\|\s*\n\s*(\d+)\.\s*(.+?)\s*-\s*Christ in Song/);
  if (!fm) return null;
  const number = Number(fm[1]);
  const title = titleCase(fm[2].trim());
  const body = (md.match(/```txt\s*\n([\s\S]*?)```/) || [])[1] || '';
  const blocks = body.replace(/\r/g, '').split(/\n\s*\n/).map((b) => b.split('\n').map((l) => l.trim()).filter(Boolean)).filter((b) => b.length);
  const verses = [];
  let refrain;
  for (const b of blocks) {
    let lines = b.map((l) => l.replace(/\s*\[(Refrain|Chorus)\]\s*$/i, ''));
    if (/^(refrain|chorus)\s*:?$/i.test(lines[0])) {
      if (!refrain) refrain = lines.slice(1).map(clean).filter(Boolean);
      continue;
    }
    if (/^\d+\.?$/.test(lines[0])) lines = lines.slice(1);
    else if (/^\d+\.\s+\S/.test(lines[0])) lines[0] = lines[0].replace(/^\d+\.\s+/, '');
    lines = lines.map(clean).filter(Boolean);
    if (lines.length) verses.push(lines);
  }
  const row = (k) => {
    const m = md.match(new RegExp(`^${k}\\s*\\|\\s*(.*?)\\s*\\|?\\s*$`, 'm'));
    const v = m ? m[1].trim() : "";
    return v && !/^(-|undefined|null)$/i.test(v) ? v : undefined;
  };
  return {
    n: number, t: title, v: verses, ...(refrain?.length ? { r: refrain } : {}),
    a: row('Author'), c: row('Composer'), s: row('Subjects'), x: row('Texts'),
  };
}

const out = [];
const failed = [];
for (let i = 0; i < files.length; i += 16) {
  const batch = files.slice(i, i + 16);
  const res = await Promise.all(batch.map(async (f) => { try { return parse(await get(f)); } catch { failed.push(f); return null; } }));
  res.forEach((h, k) => (h ? out.push(h) : failed.push(batch[k])));
  process.stdout.write(`\r${Math.min(i + 16, files.length)}/${files.length}`);
}
out.sort((a, b) => a.n - b.n);
// keep the first entry when a number appears twice
const seen = new Set();
const hymns = out.filter((h) => (seen.has(h.n) ? false : seen.add(h.n)));
const empty = hymns.filter((h) => !h.v.length).map((h) => h.n);
fs.writeFileSync(path.resolve('src/content/hymnal-cis.json'), JSON.stringify(hymns));
console.log(`\nwrote ${hymns.length} hymns; without verses: ${empty.length}; failed: ${failed.length}`);
if (failed.length) console.log(failed.slice(0, 20));
