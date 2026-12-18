import { router } from 'expo-router';
import { parseRef } from '../content/books';
import type { Kind, State } from './store';
import type { Target } from './search';

type SetBible = (p: State['bible']) => void;

/** Opens any search result / saved item in its home module. */
export function openTarget(target: Target, setBible: SetBible) {
  switch (target.type) {
    case 'bible':
      setBible({ book: target.ref.book, chapter: target.ref.chapter, verse: target.ref.verse });
      router.navigate('/bible');
      return;
    case 'hymn':
      router.push(`/hymnal/${target.number}`);
      return;
    case 'lesson':
      router.push({ pathname: '/lessons/day', params: { division: target.division, week: target.week, day: target.day } });
      return;
    case 'egw':
      router.push({ pathname: '/library/read', params: { book: target.book, chapter: target.chapter, para: target.para ?? '' } });
  }
}

/** Turns a stored (kind, key) pair from bookmarks / notes / history into a navigation target. */
export function targetFor(kind: Kind, key: string): Target | undefined {
  if (kind === 'bible') {
    const [b, c, v] = key.split('.').map(Number);
    if (Number.isNaN(b)) { const r = parseRef(key); return r ? { type: 'bible', ref: r } : undefined; }
    return { type: 'bible', ref: { book: b, chapter: c, verse: v || undefined } };
  }
  if (kind === 'hymn') return { type: 'hymn', number: Number(key) };
  if (kind === 'lesson') {
    // "adult-2026-q4/12/3" (progress key) or "adult/12/3" (history key)
    const [q, w, d] = key.split('/');
    return { type: 'lesson', division: q.split('-')[0], week: Number(w), day: Number(d) };
  }
  const [book, ch, para] = key.split('/');
  return { type: 'egw', book, chapter: Number(ch), para: para ? Number(para) : undefined };
}
