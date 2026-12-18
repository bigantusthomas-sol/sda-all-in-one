// HYMNAL: "Christ in Song" (F. E. Belden, revised and enlarged edition, 1908).
// An Adventist hymnal in use before the Church Hymnal (1941); public domain (published 1908).
// Text transcription: Advent Hymnals project (github.com/adventHymnals/christ-in-song-v4),
// imported with scripts/import-christ-in-song.mjs. Numbers are the book's own numbers.
// The current Seventh-day Adventist Hymnal (1985) is copyrighted and is NOT included.
import RAW from './hymnal-cis.json';

export type Hymn = {
  number: number;
  title: string;
  author: string;
  composer?: string;
  scripture?: string;
  verses: string[][]; // each verse is a list of lines
  refrain?: string[];
  topics: string[];
};

type RawHymn = { n: number; t: string; v: string[][]; r?: string[]; a?: string; c?: string; s?: string; x?: string };

export const HYMNAL_META = {
  id: 'christ-in-song-1908',
  title: 'Christ in Song (1908)',
  short: 'Christ in Song · 1908',
  contentType: 'hymnal',
  source: 'Advent Hymnals transcription (github.com/adventHymnals/christ-in-song-v4)',
  edition: 'F. E. Belden, revised and enlarged edition, 1908; book numbering',
  importedOn: '2026-12-18',
  rights: 'public-domain',
  offline: true,
};

function topicsOf(s?: string): string[] {
  if (!s) return [];
  const out = new Set<string>();
  for (const part of s.split(';')) {
    for (const bit of part.split(':')) {
      const x = bit.trim();
      if (x && !/^special selections$/i.test(x)) out.add(x);
    }
  }
  return [...out];
}

export const HYMNS: Hymn[] = (RAW as RawHymn[]).map((h) => ({
  number: h.n, title: h.t, author: h.a ?? 'Unknown', composer: h.c, scripture: h.x,
  verses: h.v, refrain: h.r, topics: topicsOf(h.s),
}));

const BY_NUMBER = new Map(HYMNS.map((h, i) => [h.number, i]));
export const hymnByNumber = (n: number) => { const i = BY_NUMBER.get(n); return i === undefined ? undefined : HYMNS[i]; };
export const hymnIndex = (n: number) => BY_NUMBER.get(n) ?? -1;
export const HYMN_COUNT = HYMNS.length;
