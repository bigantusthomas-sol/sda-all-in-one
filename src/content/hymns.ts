// HYMNAL: Seventh-day Adventist Hymnal (Review and Herald, 1985), numbers 1 to 695 in the book's order.
// Numbers, titles and first lines come from the Advent Hymnals transcription
// (github.com/adventHymnals/seventh-day-adventist-hymnal-v4), built with scripts/import-sdah-hymnal.mjs.
// Words are included only where the text is public domain (printed in Christ in Song, 1908, or an
// earlier Advent hymnal, or hand-checked). The rest are still under copyright: the app shows the
// number, title and first line and points to the printed hymnal.
import RAW from './hymnal-sdah.json';

export type Hymn = {
  number: number;
  title: string;
  firstLine: string;
  author?: string;
  source?: string;          // why the words are public domain, e.g. "Christ in Song 765"
  hasWords: boolean;
  verses: string[][];       // each verse is a list of lines; empty when the words are under copyright
  refrain?: string[];
  topics: string[];
};

type RawHymn = { n: number; t: string; f: string; v?: string[][]; r?: string[]; s?: string; a?: string };

export const HYMNAL_META = {
  id: 'sda-hymnal-1985',
  title: 'Seventh-day Adventist Hymnal',
  short: 'SDA Hymnal',
  contentType: 'hymnal',
  source: 'Numbering: Advent Hymnals transcription. Public-domain words only.',
  edition: 'Seventh-day Adventist Hymnal (1985), numbers 1 to 695',
  importedOn: '2026-12-18',
  rights: 'public-domain words; copyrighted texts listed by number and title only',
  offline: true,
};

export const HYMNS: Hymn[] = (RAW as RawHymn[]).map((h) => ({
  number: h.n, title: h.t, firstLine: h.f, author: h.a, source: h.s,
  hasWords: !!h.v?.length, verses: h.v ?? [], refrain: h.r, topics: [],
}));

const BY_NUMBER = new Map(HYMNS.map((h, i) => [h.number, i]));
export const hymnByNumber = (n: number) => { const i = BY_NUMBER.get(n); return i === undefined ? undefined : HYMNS[i]; };
export const hymnIndex = (n: number) => BY_NUMBER.get(n) ?? -1;
export const HYMN_COUNT = HYMNS.length;
export const WORDS_COUNT = HYMNS.filter((h) => h.hasWords).length;
