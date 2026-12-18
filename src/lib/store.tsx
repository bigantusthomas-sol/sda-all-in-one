// Guest-mode personal data, saved on the device (PRD §6.21–6.23, §10.1).
// One JSON document in AsyncStorage (localStorage on web). Later this module is the
// seam where Supabase sync plugs in: every record has a stable id and updatedAt.
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ThemeName } from '../ui/theme';

export type Kind = 'bible' | 'lesson' | 'hymn' | 'egw';

export type Bookmark = { id: string; kind: Kind; key: string; label: string; excerpt?: string; createdAt: number };
export type Note = { id: string; kind: Kind; key: string; label: string; text: string; updatedAt: number };
export type HistoryItem = { kind: Kind; key: string; label: string; at: number };

export type State = {
  settings: { theme: ThemeName; fontScale: number; translation: string; compareWith: string };
  bible: { book: number; chapter: number; verse?: number };
  highlights: Record<string, string>; // "kjv-free" key "book.chapter.verse" → colour name
  bookmarks: Bookmark[];
  notes: Note[];
  favouriteHymns: number[];
  history: HistoryItem[];
  lessons: { division: string; completed: string[]; last?: { division: string; week: number; day: number } }; // completed: "quarterId/week/day"
  egwPositions: Record<string, number>; // bookId → chapter (1-based)
  downloads: Record<string, { at: number; bytes: number }>;
  onboarded: boolean;
  /** Bible reading plan (lib/readingPlan.ts). start is a local date, YYYY-MM-DD. */
  plan?: { perDay: number; start: string; createdAt: number };
  /** Chapters read ("book.chapter"), and which ones were ticked on each local date. */
  reading: { read: string[]; log: Record<string, string[]>; celebrated?: string };
};

export const initialState: State = {
  settings: { theme: 'system', fontScale: 1, translation: 'kjv', compareWith: 'asv' },
  bible: { book: 42, chapter: 3 },
  highlights: {},
  bookmarks: [],
  notes: [],
  favouriteHymns: [],
  history: [],
  lessons: { division: '', completed: [] },
  egwPositions: {},
  downloads: {},
  onboarded: false,
  reading: { read: [], log: {} },
};

const KEY = 'sda-all-in-one:v1';
const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

type Ctx = {
  state: State;
  ready: boolean;
  update: (fn: (s: State) => State) => void;
  // helpers
  setSettings: (p: Partial<State['settings']>) => void;
  setBible: (p: State['bible']) => void;
  toggleBookmark: (b: Omit<Bookmark, 'id' | 'createdAt'>) => boolean;
  isBookmarked: (kind: Kind, key: string) => boolean;
  saveNote: (n: Omit<Note, 'id' | 'updatedAt'>) => void;
  deleteNote: (id: string) => void;
  noteFor: (kind: Kind, key: string) => Note | undefined;
  setHighlight: (key: string, colour?: string) => void;
  toggleFavouriteHymn: (n: number) => void;
  pushHistory: (h: Omit<HistoryItem, 'at'>) => void;
  toggleLessonComplete: (key: string) => void;
  reset: () => void;
};

const StoreContext = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>(initialState);
  const [ready, setReady] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) {
          const saved = JSON.parse(raw);
          setState({ ...initialState, ...saved, settings: { ...initialState.settings, ...saved.settings } });
        }
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
    }, 250);
  }, [state, ready]);

  const update = useCallback((fn: (s: State) => State) => setState(fn), []);

  const value = useMemo<Ctx>(() => ({
    state, ready, update,
    setSettings: (p) => update((s) => ({ ...s, settings: { ...s.settings, ...p } })),
    setBible: (p) => update((s) => ({ ...s, bible: p })),
    toggleBookmark: (b) => {
      const exists = state.bookmarks.some((x) => x.kind === b.kind && x.key === b.key);
      update((s) => ({
        ...s,
        bookmarks: exists
          ? s.bookmarks.filter((x) => !(x.kind === b.kind && x.key === b.key))
          : [{ ...b, id: uid(), createdAt: Date.now() }, ...s.bookmarks],
      }));
      return !exists;
    },
    isBookmarked: (kind, key) => state.bookmarks.some((x) => x.kind === kind && x.key === key),
    saveNote: (n) => update((s) => {
      const existing = s.notes.find((x) => x.kind === n.kind && x.key === n.key);
      if (!n.text.trim()) return { ...s, notes: s.notes.filter((x) => x !== existing) };
      const note: Note = { ...n, id: existing?.id ?? uid(), updatedAt: Date.now() };
      return { ...s, notes: [note, ...s.notes.filter((x) => x !== existing)] };
    }),
    deleteNote: (id) => update((s) => ({ ...s, notes: s.notes.filter((x) => x.id !== id) })),
    noteFor: (kind, key) => state.notes.find((x) => x.kind === kind && x.key === key),
    setHighlight: (key, colour) => update((s) => {
      const h = { ...s.highlights };
      if (colour) h[key] = colour; else delete h[key];
      return { ...s, highlights: h };
    }),
    toggleFavouriteHymn: (n) => update((s) => ({
      ...s,
      favouriteHymns: s.favouriteHymns.includes(n) ? s.favouriteHymns.filter((x) => x !== n) : [n, ...s.favouriteHymns],
    })),
    pushHistory: (h) => update((s) => ({
      ...s,
      history: [{ ...h, at: Date.now() }, ...s.history.filter((x) => !(x.kind === h.kind && x.key === h.key))].slice(0, 40),
    })),
    toggleLessonComplete: (key) => update((s) => ({
      ...s,
      lessons: {
        ...s.lessons,
        completed: s.lessons.completed.includes(key) ? s.lessons.completed.filter((k) => k !== key) : [...s.lessons.completed, key],
      },
    })),
    reset: () => update(() => initialState),
  }), [state, ready, update]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const c = useContext(StoreContext);
  if (!c) throw new Error('useStore outside StoreProvider');
  return c;
}
