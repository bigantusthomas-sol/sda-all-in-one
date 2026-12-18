// Live Sabbath School data from Adventech, the official Sabbath School app publisher.
// Only the lesson structure (quarter, lesson and day titles, dates) is read here; the lesson
// text itself is © General Conference and is shown from Adventech's own reader, never copied.
// Responses are kept on the device so the lists still open without a connection.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

const API = 'https://sabbath-school.adventech.io/api/v2/en';
export const READER = 'https://sabbath-school.adventech.io/en';
const CACHE = 'sda-all-in-one:ss:';

export type SSQuarterly = { id: string; title: string; description?: string; human_date: string; start_date: string; end_date: string; color_primary: string; cover?: string; quarterly_group?: { name: string; order: number } };
export type SSLesson = { id: string; title: string; start_date: string; end_date: string; cover?: string };
export type SSDay = { id: string; title: string; date: string };
export type SSQuarterData = { quarterly: SSQuarterly; lessons: SSLesson[] };
export type SSLessonData = { lesson: SSLesson; days: SSDay[] };

/** "26/09/2026" to a local Date at noon. */
export function ssDate(s: string): Date {
  const [d, m, y] = s.split('/').map(Number);
  return new Date(y, m - 1, d, 12);
}
const dayStart = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
export const isWithin = (start: string, end: string, today = new Date()) =>
  dayStart(ssDate(start)) <= dayStart(today) && dayStart(today) <= dayStart(ssDate(end));
export const isWeekday = (d: SSDay) => /^0[1-7]$/.test(d.id);
export const readerUrl = (q: string, l: string, d: string) => `${READER}/${q}/${l}/${d}`;

// Warm up the connection to the publisher so lessons open faster on phones.
if (typeof document !== 'undefined') {
  for (const href of ['https://sabbath-school.adventech.io']) {
    const link = document.createElement('link');
    link.rel = 'preconnect'; link.href = href; link.crossOrigin = '';
    document.head.appendChild(link);
  }
}

/** The full index holds every quarterly ever published (about 1 MB). Keep current and upcoming ones, with the fields the app uses. */
function slimIndex(all: SSQuarterly[]): SSQuarterly[] {
  const soon = new Date(); soon.setDate(soon.getDate() - 1);
  return all
    .filter((q) => ssDate(q.end_date) >= soon)
    .map(({ id, title, human_date, start_date, end_date, color_primary, cover, quarterly_group }) => ({ id, title, human_date, start_date, end_date, color_primary, cover, quarterly_group }));
}

const memory = new Map<string, unknown>();
const inflight = new Map<string, Promise<unknown>>();

async function getJson<T>(path: string): Promise<T> {
  if (inflight.has(path)) return inflight.get(path) as Promise<T>;
  const p = (async () => {
    try {
      const r = await fetch(`${API}/${path}`);
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      let data = (await r.json()) as T;
      if (path === 'quarterlies/index.json') data = slimIndex(data as unknown as SSQuarterly[]) as unknown as T;
      memory.set(path, data);
      AsyncStorage.setItem(CACHE + path, JSON.stringify(data)).catch(() => {});
      return data;
    } finally { inflight.delete(path); }
  })();
  inflight.set(path, p);
  return p;
}

async function cached<T>(path: string): Promise<T | undefined> {
  if (memory.has(path)) return memory.get(path) as T;
  try {
    const raw = await AsyncStorage.getItem(CACHE + path);
    if (raw) { const d = JSON.parse(raw) as T; memory.set(path, d); return d; }
  } catch { /* ignore */ }
  return undefined;
}

export type Live<T> = { data?: T; loading: boolean; error?: string };

/** Shows the saved copy at once, then refreshes from the network. */
function useLive<T>(path: string | undefined): Live<T> {
  const [st, setSt] = useState<Live<T> & { path?: string }>(() => ({ data: path ? (memory.get(path) as T | undefined) : undefined, loading: !!path, path }));
  if (st.path !== path) setSt({ data: path ? (memory.get(path) as T | undefined) : undefined, loading: !!path, path });
  useEffect(() => {
    if (!path) return;
    let alive = true;
    cached<T>(path).then((d) => { if (alive && d) setSt((s) => (s.path === path ? { ...s, data: s.data ?? d } : s)); });
    getJson<T>(path)
      .then((d) => alive && setSt({ data: d, loading: false, path }))
      .catch(() => alive && setSt((s) => (s.path === path ? { ...s, loading: false, error: s.data ? undefined : 'offline' } : s)));
    return () => { alive = false; };
  }, [path]);
  return { data: st.data, loading: st.loading && !st.data, error: st.error };
}

/** The quarterlies running today (Standard Adult, InVerse, Easy Reading...), in the publisher's order. */
export function useCurrentQuarterlies(): Live<SSQuarterly[]> {
  const all = useLive<SSQuarterly[]>('quarterlies/index.json');
  const list = all.data ? all.data.filter((q) => isWithin(q.start_date, q.end_date)).sort((a, b) => (a.quarterly_group?.order ?? 999) - (b.quarterly_group?.order ?? 999)) : undefined;
  return { ...all, data: list };
}
export const useQuarter = (id?: string) => useLive<SSQuarterData>(id ? `quarterlies/${id}/index.json` : undefined);
export const useLessonDays = (q?: string, l?: string) => useLive<SSLessonData>(q && l ? `quarterlies/${q}/lessons/${l}/index.json` : undefined);

/** Lesson and day for today, falling back to the first lesson. */
export function todayIn(lessons: SSLesson[], today = new Date()): { lesson: SSLesson; dayIndex: number } | undefined {
  if (!lessons.length) return undefined;
  const lesson = lessons.find((l) => isWithin(l.start_date, l.end_date, today)) ?? lessons[0];
  const diff = Math.round((dayStart(today) - dayStart(ssDate(lesson.start_date))) / 86400000);
  return { lesson, dayIndex: Math.min(6, Math.max(0, diff)) };
}

export const DAY_SHORT = ['Sab', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
export const DAY_NAMES = ['Sabbath', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
export const progressKey = (q: string, l: string, d: string) => `${q}/${l}/${d}`;
export const groupName = (q: SSQuarterly) => q.quarterly_group?.name ?? 'Adult';

/** Lesson and day titles saved on this device, for universal search. */
export async function searchableLessons(): Promise<{ q: string; l: string; d: string; title: string; lesson: string; group: string }[]> {
  const out: { q: string; l: string; d: string; title: string; lesson: string; group: string }[] = [];
  const all = await cached<SSQuarterly[]>('quarterlies/index.json');
  for (const qq of (all ?? []).filter((x) => isWithin(x.start_date, x.end_date))) {
    const quarter = await cached<SSQuarterData>(`quarterlies/${qq.id}/index.json`);
    for (const les of quarter?.lessons ?? []) {
      out.push({ q: qq.id, l: les.id, d: '01', title: les.title, lesson: les.title, group: groupName(qq) });
      const days = await cached<SSLessonData>(`quarterlies/${qq.id}/lessons/${les.id}/index.json`);
      for (const d of days?.days ?? []) if (d.title !== les.title) out.push({ q: qq.id, l: les.id, d: d.id, title: d.title, lesson: les.title, group: groupName(qq) });
    }
  }
  return out;
}
