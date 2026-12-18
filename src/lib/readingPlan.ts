// Read-through-the-Bible plan: pace, daily chapters, progress, streak.
// All local to the device, stored in the app's State (lib/store.tsx).
import { BOOKS } from '../content/books';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { State, useStore } from './store';

export const OT_BOOKS = 39;
const range = (from: number, to: number) => BOOKS.slice(from, to).flatMap((b, i) => Array.from({ length: b.chapters }, (_, c) => ({ book: from + i, chapter: c + 1 })));
export type Chapter = { book: number; chapter: number };
export const OT = range(0, OT_BOOKS);         // 929 chapters
export const NT = range(OT_BOOKS, BOOKS.length); // 260 chapters
export const TOTAL = OT.length + NT.length;   // 1,189

export const PACES = [
  { perDay: 5, ot: 4, nt: 1, minutes: 'About 20 minutes' },
  { perDay: 10, ot: 8, nt: 2, minutes: 'About 40 minutes' },
  { perDay: 15, ot: 12, nt: 3, minutes: 'About an hour' },
];
export const planDays = (perDay: number) => Math.ceil(TOTAL / perDay);

export const chapterKey = (c: Chapter) => `${c.book}.${c.chapter}`;
export const chapterLabel = (c: Chapter) => `${BOOKS[c.book].name} ${c.chapter}`;

const SECTIONS: [number, string][] = [[5, 'Law'], [17, 'History'], [22, 'Poetry'], [27, 'Major Prophets'], [39, 'Minor Prophets'], [43, 'Gospels'], [44, 'History'], [65, 'Letters'], [66, 'Prophecy']];
export const sectionOf = (book: number) => SECTIONS.find(([end]) => book < end)![1];

// ---------- dates (local, YYYY-MM-DD) ----------
export const ymd = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const fromYmd = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
export const addDays = (s: string, n: number) => { const d = fromYmd(s); d.setDate(d.getDate() + n); return ymd(d); };
export const dayIndex = (start: string, date = ymd()) => Math.round((fromYmd(date).getTime() - fromYmd(start).getTime()) / 86400000);

/** Chapters for plan day i (0-based): exactly perDay chapters (the last day may have fewer),
 *  Old and New Testament mixed in proportion so both finish on the same day. */
export function chaptersForDay(perDay: number, i: number): Chapter[] {
  if (i < 0 || i >= planDays(perDay)) return [];
  const ntBy = (n: number) => Math.round((n * NT.length) / TOTAL); // NT chapters among the first n of the plan
  const from = i * perDay, to = Math.min((i + 1) * perDay, TOTAL);
  return [...OT.slice(from - ntBy(from), to - ntBy(to)), ...NT.slice(ntBy(from), ntBy(to))];
}

/** Everything the Home screen and plan screens need, derived from state. */
export function planStatus(s: State, today = ymd()) {
  const plan = s.plan;
  const read = new Set(s.reading.read);
  const pct = (read.size / TOTAL) * 100;
  const readToday = s.reading.log[today]?.length ?? 0;
  if (!plan) return { plan, read, pct, readToday, todayList: [] as Chapter[], catchUp: [] as Chapter[], streak: streakOf(s, today), day: 0, days: 0 };
  const day = dayIndex(plan.start, today);
  const days = planDays(plan.perDay);
  const todayList = chaptersForDay(plan.perDay, day);
  const catchUp: Chapter[] = [];
  for (let i = 0; i < Math.min(day, days); i++) for (const c of chaptersForDay(plan.perDay, i)) if (!read.has(chapterKey(c))) catchUp.push(c);
  return { plan, read, pct, readToday, todayList, catchUp, streak: streakOf(s, today), day, days };
}

/** A day counts toward the streak when at least one chapter was read that day. */
export function streakOf(s: State, today = ymd()): number {
  const has = (d: string) => (s.reading.log[d]?.length ?? 0) > 0;
  let d = has(today) ? today : addDays(today, -1); // today still open: keep yesterday's streak alive
  let n = 0;
  while (has(d)) { n++; d = addDays(d, -1); }
  return n;
}

/** Fraction of the daily goal read on a date (0 to 1), for the week rings. */
/** How many chapters the plan sets for a date (1 when there is no plan, so any reading counts). */
export const goalFor = (s: State, date: string) => {
  if (!s.plan) return 1;
  return chaptersForDay(s.plan.perDay, dayIndex(s.plan.start, date)).length || s.plan.perDay;
};

export const dayProgress = (s: State, date: string) => {
  const goal = goalFor(s, date);
  return Math.min(1, (s.reading.log[date]?.length ?? 0) / goal);
};

/** Today's local date, kept current: rolls over at midnight and when the app comes back to the front. */
export function useToday() {
  const [today, setToday] = useState(ymd);
  useEffect(() => {
    const check = () => setToday(ymd());
    const timer = setInterval(check, 30_000);
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') check(); });
    return () => { clearInterval(timer); sub.remove(); };
  }, []);
  return today;
}

export function useReadingPlan() {
  const { state, update } = useStore();
  const today = useToday();
  const toggleRead = (c: Chapter): boolean => {
    const k = chapterKey(c);
    const now = ymd(); // the date at the moment of ticking
    const was = state.reading.read.includes(k);
    update((s) => {
      const read = was ? s.reading.read.filter((x) => x !== k) : [...s.reading.read, k];
      const todays = s.reading.log[now] ?? [];
      const log = { ...s.reading.log, [now]: was ? todays.filter((x) => x !== k) : [...todays.filter((x) => x !== k), k] };
      if (!log[now].length) delete log[now];
      return { ...s, reading: { ...s.reading, read, log } };
    });
    return !was;
  };
  const startPlan = (perDay: number, start = ymd()) => update((s) => ({ ...s, plan: { perDay, start, createdAt: Date.now() } }));
  const endPlan = () => update((s) => ({ ...s, plan: undefined }));
  const markCelebrated = (date = ymd()) => update((s) => ({ ...s, reading: { ...s.reading, celebrated: date } }));
  return { state, today, status: planStatus(state, today), toggleRead, startPlan, endPlan, markCelebrated };
}
