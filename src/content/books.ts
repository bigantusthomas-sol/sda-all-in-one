// Canonical 66-book order. Index matches the order in the Bible JSON files.
export type BookMeta = { name: string; short: string; chapters: number; aliases: string[] };

const B = (name: string, short: string, chapters: number, ...aliases: string[]): BookMeta => ({ name, short, chapters, aliases });

export const BOOKS: BookMeta[] = [
  B('Genesis', 'Gen', 50, 'gn', 'ge'), B('Exodus', 'Exod', 40, 'ex', 'exo'), B('Leviticus', 'Lev', 27, 'lv'),
  B('Numbers', 'Num', 36, 'nm', 'nb'), B('Deuteronomy', 'Deut', 34, 'dt', 'deu'), B('Joshua', 'Josh', 24, 'jos'),
  B('Judges', 'Judg', 21, 'jdg', 'jg'), B('Ruth', 'Ruth', 4, 'ru'), B('1 Samuel', '1 Sam', 31, '1sa', '1sm'),
  B('2 Samuel', '2 Sam', 24, '2sa', '2sm'), B('1 Kings', '1 Kgs', 22, '1ki', '1kg'), B('2 Kings', '2 Kgs', 25, '2ki', '2kg'),
  B('1 Chronicles', '1 Chr', 29, '1ch'), B('2 Chronicles', '2 Chr', 36, '2ch'), B('Ezra', 'Ezra', 10, 'ezr'),
  B('Nehemiah', 'Neh', 13, 'ne'), B('Esther', 'Esth', 10, 'est'), B('Job', 'Job', 42, 'jb'),
  B('Psalms', 'Ps', 150, 'psalm', 'psa', 'pss'), B('Proverbs', 'Prov', 31, 'pr', 'prv'), B('Ecclesiastes', 'Eccl', 12, 'ecc', 'qoh'),
  B('Song of Solomon', 'Song', 8, 'song of songs', 'sos', 'canticles'), B('Isaiah', 'Isa', 66, 'is'), B('Jeremiah', 'Jer', 52, 'je'),
  B('Lamentations', 'Lam', 5, 'la'), B('Ezekiel', 'Ezek', 48, 'eze', 'ezk'), B('Daniel', 'Dan', 12, 'dn', 'da'),
  B('Hosea', 'Hos', 14, 'ho'), B('Joel', 'Joel', 3, 'jl'), B('Amos', 'Amos', 9, 'am'), B('Obadiah', 'Obad', 1, 'ob'),
  B('Jonah', 'Jonah', 4, 'jon'), B('Micah', 'Mic', 7, 'mi'), B('Nahum', 'Nah', 3, 'na'), B('Habakkuk', 'Hab', 3, 'hb'),
  B('Zephaniah', 'Zeph', 3, 'zep'), B('Haggai', 'Hag', 2, 'hg'), B('Zechariah', 'Zech', 14, 'zec'), B('Malachi', 'Mal', 4, 'ml'),
  B('Matthew', 'Matt', 28, 'mt', 'mat'), B('Mark', 'Mark', 16, 'mk', 'mrk'), B('Luke', 'Luke', 24, 'lk', 'luk'),
  B('John', 'John', 21, 'jn', 'jhn'), B('Acts', 'Acts', 28, 'act'), B('Romans', 'Rom', 16, 'ro', 'rm'),
  B('1 Corinthians', '1 Cor', 16, '1co'), B('2 Corinthians', '2 Cor', 13, '2co'), B('Galatians', 'Gal', 6, 'ga'),
  B('Ephesians', 'Eph', 6, 'ep'), B('Philippians', 'Phil', 4, 'php', 'pp'), B('Colossians', 'Col', 4, 'co'),
  B('1 Thessalonians', '1 Thess', 5, '1th'), B('2 Thessalonians', '2 Thess', 3, '2th'), B('1 Timothy', '1 Tim', 6, '1ti'),
  B('2 Timothy', '2 Tim', 4, '2ti'), B('Titus', 'Titus', 3, 'tit'), B('Philemon', 'Phlm', 1, 'phm'),
  B('Hebrews', 'Heb', 13, 'he'), B('James', 'Jas', 5, 'jm', 'jam'), B('1 Peter', '1 Pet', 5, '1pe', '1pt'),
  B('2 Peter', '2 Pet', 3, '2pe', '2pt'), B('1 John', '1 John', 5, '1jn', '1jo'), B('2 John', '2 John', 1, '2jn', '2jo'),
  B('3 John', '3 John', 1, '3jn', '3jo'), B('Jude', 'Jude', 1, 'jud'), B('Revelation', 'Rev', 22, 're', 'rv', 'apocalypse'),
];

const norm = (s: string) => s.toLowerCase().replace(/\./g, '').replace(/\s+/g, ' ').trim();
const lookup = new Map<string, number>();
BOOKS.forEach((b, i) => {
  [b.name, b.short, ...b.aliases].forEach((k) => {
    lookup.set(norm(k), i);
    lookup.set(norm(k).replace(/ /g, ''), i);
  });
});

export function findBook(name: string): number | undefined {
  const n = norm(name);
  if (lookup.has(n)) return lookup.get(n);
  if (lookup.has(n.replace(/ /g, ''))) return lookup.get(n.replace(/ /g, ''));
  // Prefix match ("Gene", "Revel") — only when unambiguous
  const hits = BOOKS.map((b, i) => [norm(b.name), i] as const).filter(([k]) => k.startsWith(n) && n.length >= 3);
  return hits.length === 1 ? hits[0][1] : undefined;
}

export type Ref = { book: number; chapter: number; verse?: number; verseEnd?: number };

/** Parses "John 3:16", "Heb. 11:1-6", "1 Cor 13", "Ps 23:1–4". Chapter and verse are 1-based. */
export function parseRef(input: string): Ref | undefined {
  const m = input.trim().match(/^((?:[1-3]\s*)?[A-Za-z][A-Za-z .]*?)\s*(\d+)(?:\s*[:.]\s*(\d+)(?:\s*[-–]\s*(\d+))?)?$/);
  if (!m) return undefined;
  const book = findBook(m[1]);
  if (book === undefined) return undefined;
  const chapter = Number(m[2]);
  if (chapter < 1 || chapter > BOOKS[book].chapters) return undefined;
  return {
    book, chapter,
    verse: m[3] ? Number(m[3]) : undefined,
    verseEnd: m[4] ? Number(m[4]) : undefined,
  };
}

export function formatRef(r: Ref, short = false): string {
  const name = short ? BOOKS[r.book].short : BOOKS[r.book].name;
  let s = `${name} ${r.chapter}`;
  if (r.verse) s += `:${r.verse}`;
  if (r.verseEnd && r.verseEnd !== r.verse) s += `–${r.verseEnd}`;
  return s;
}

export const refKey = (book: number, chapter: number, verse: number) => `${book}.${chapter}.${verse}`;
