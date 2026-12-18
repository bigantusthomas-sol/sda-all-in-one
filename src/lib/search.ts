// Universal search across the four libraries (PRD §7). Runs entirely on-device over content that is
// loaded or downloaded, so it also works offline. Each result carries its source module.
import { BOOKS, formatRef, parseRef, Ref } from '../content/books';
import { HYMNS } from '../content/hymns';
import { BibleData, EgwData, load, RESOURCES } from './content';
import { searchableLessons } from './sabbathSchool';

export type Module = 'bible' | 'lessons' | 'hymns' | 'egw';
export type Hit = { id: string; title: string; snippet: string; module: Module; target: Target };
export type Target =
  | { type: 'bible'; ref: Ref }
  | { type: 'hymn'; number: number }
  | { type: 'lesson'; q: string; l: string; d: string }
  | { type: 'egw'; book: string; chapter: number; para?: number };
export type Results = { query: string; direct: Hit[]; groups: Record<Module, { hits: Hit[]; total: number }>; skipped: string[] };

const LIMIT = 60;
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function snippet(text: string, re: RegExp, len = 150) {
  const m = re.exec(text);
  re.lastIndex = 0;
  if (!m) return text.slice(0, len);
  const start = Math.max(0, m.index - 50);
  return (start > 0 ? '…' : '') + text.slice(start, start + len).trim() + (start + len < text.length ? '…' : '');
}

export async function searchAll(raw: string, translation = 'kjv'): Promise<Results> {
  const query = raw.trim();
  const empty = (): { hits: Hit[]; total: number } => ({ hits: [], total: 0 });
  const res: Results = { query, direct: [], groups: { bible: empty(), lessons: empty(), hymns: empty(), egw: empty() }, skipped: [] };
  if (query.length < 2 && !/^\d+$/.test(query)) return res;

  // Direct jumps: a Bible reference or a hymn number.
  const ref = parseRef(query);
  if (ref) res.direct.push({ id: 'ref', title: `Go to ${formatRef(ref)}`, snippet: 'Open in the Bible', module: 'bible', target: { type: 'bible', ref } });
  if (/^\d{1,3}$/.test(query)) {
    const h = HYMNS.find((x) => x.number === Number(query));
    if (h) res.direct.push({ id: `hymn-${h.number}`, title: `Hymn ${h.number} · ${h.title}`, snippet: h.firstLine, module: 'hymns', target: { type: 'hymn', number: h.number } });
  }

  const words = query.split(/\s+/).filter(Boolean).map(escape);
  const re = new RegExp(`\\b${words.join('\\W+')}`, 'i');
  const reG = new RegExp(re.source, 'gi');

  // Hymns: title first, then lyrics, then topics.
  for (const h of HYMNS) {
    const lines = [h.firstLine, ...h.verses.flat(), ...(h.refrain ?? [])];
    const inTitle = re.test(h.title);
    const line = lines.find((l) => re.test(l));
    const topic = h.topics.find((tp) => re.test(tp));
    if (inTitle || line || topic) {
      res.groups.hymns.total++;
      res.groups.hymns.hits.push({ id: `h${h.number}`, title: `${h.number} · ${h.title}`, snippet: line ?? (topic ? `Topic: ${h.topics.join(', ')}` : h.firstLine), module: 'hymns', target: { type: 'hymn', number: h.number } });
    }
  }
  res.groups.hymns.hits.sort((a, b) => Number(re.test(b.title)) - Number(re.test(a.title)));

  // Lessons: titles of the official quarter saved on this device (the lesson text stays with the publisher)
  try {
    for (const x of await searchableLessons()) {
      if (re.test(x.title) || re.test(x.lesson)) {
        res.groups.lessons.total++;
        res.groups.lessons.hits.push({ id: `l-${x.q}-${x.l}-${x.d}`, title: x.title, snippet: `${x.group} · Lesson ${Number(x.l)}: ${x.lesson}`, module: 'lessons', target: { type: 'lesson', q: x.q, l: x.l, d: x.d } });
      }
    }
  } catch { res.skipped.push('Sabbath School'); }

  // Bible (selected translation, else KJV)
  try {
    const bible = await load<BibleData>(translation).catch(() => load<BibleData>('kjv'));
    bible.books.forEach((chapters, b) => chapters.forEach((verses, c) => verses.forEach((v, i) => {
      if (re.test(v)) {
        res.groups.bible.total++;
        if (res.groups.bible.hits.length < LIMIT) {
          const r = { book: b, chapter: c + 1, verse: i + 1 };
          res.groups.bible.hits.push({ id: `b${b}.${c}.${i}`, title: `${BOOKS[b].name} ${c + 1}:${i + 1}`, snippet: v, module: 'bible', target: { type: 'bible', ref: r } });
        }
      }
    })));
  } catch { res.skipped.push('Bible'); }

  // Ellen G. White books that are available
  for (const r of RESOURCES.filter((x) => x.kind === 'egw')) {
    try {
      const book = await load<EgwData>(r.id);
      book.chapters.forEach((ch, ci) => ch.paras.forEach((p, pi) => {
        if (p.p && re.test(p.p)) {
          res.groups.egw.total++;
          if (res.groups.egw.hits.length < LIMIT) {
            res.groups.egw.hits.push({ id: `e${r.id}${ci}.${pi}`, title: `${r.title} · ${ch.title}`, snippet: snippet(p.p, reG), module: 'egw', target: { type: 'egw', book: r.id, chapter: ci + 1, para: pi + 1 } });
          }
        }
      }));
    } catch { res.skipped.push(r.title); }
  }
  return res;
}
