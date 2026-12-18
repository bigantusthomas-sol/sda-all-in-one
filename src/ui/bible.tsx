import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { BOOKS, refKey } from '../content/books';
import { BibleData, useResource } from '../lib/content';
import { useStore } from '../lib/store';
import { NoteSheet } from './NoteSheet';
import { IconButton, Loading, LoadError, Row, T, Toast, useTheme, useToast } from './kit';
import { FONTS, RADIUS } from './theme';

export const useBible = (translation: string) => useResource<BibleData>(translation);

export function getVerses(bible: BibleData | undefined, book: number, chapter: number): string[] {
  return bible?.books[book]?.[chapter - 1] ?? [];
}

/** Renders one chapter, verse per line, with highlights, notes markers and tap-to-select. */
export function ChapterView({ translation, book, chapter, focus, selected, onToggle, onVerseLayout }: {
  translation: string; book: number; chapter: number; focus?: { from: number; to: number };
  selected: number[]; onToggle: (v: number) => void; onVerseLayout?: (verse: number, y: number) => void;
}) {
  const t = useTheme();
  const { state, isBookmarked, noteFor } = useStore();
  const { data, error, loading } = useBible(translation);
  if (loading) return <Loading label={`Opening ${translation.toUpperCase()}…`} />;
  if (error) return <LoadError error={error} />;
  const verses = getVerses(data, book, chapter);

  return (
    <View>
      {verses.map((text, i) => {
        const v = i + 1;
        const key = refKey(book, chapter, v);
        const hl = state.highlights[key];
        const inFocus = focus && v >= focus.from && v <= focus.to;
        const isSel = selected.includes(v);
        const hasNote = !!noteFor('bible', key);
        const marked = isBookmarked('bible', key);
        return (
          <Pressable
            key={v}
            onPress={() => onToggle(v)}
            onLayout={(e) => onVerseLayout?.(v, e.nativeEvent.layout.y)}
            accessibilityLabel={`Verse ${v}. ${text}`}
            accessibilityState={{ selected: isSel }}
            style={{
              paddingVertical: 3, paddingHorizontal: 8, marginHorizontal: -8, borderRadius: 6,
              backgroundColor: hl ? t.highlight[hl] : inFocus ? t.accentSoft : 'transparent',
              borderLeftWidth: isSel ? 3 : 0, borderLeftColor: t.accent,
            }}
          >
            <Text style={{ fontFamily: FONTS.reading, fontSize: 18 * t.scale, lineHeight: 30 * t.scale, color: t.text }}>
              <Text style={{ fontFamily: FONTS.uiBold, fontSize: 11 * t.scale, color: t.accent }}>{v}{'  '}</Text>
              {text}
              {(hasNote || marked) && <Text style={{ color: t.accent }}>{'  '}{marked ? '◆' : ''}{hasNote ? ' ✎' : ''}</Text>}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Verse selection state + the floating action bar. Render `overlay` outside the ScrollView. */
export function useVerseSelection(translation: string, book: number, chapter: number) {
  const [selected, setSelected] = useState<number[]>([]);
  const toggle = (v: number) => setSelected((s) => (s.includes(v) ? s.filter((x) => x !== v) : [...s, v]));
  const clear = () => setSelected([]);
  const overlay = <SelectionOverlay translation={translation} book={book} chapter={chapter} selected={selected} clear={clear} />;
  return { selected, toggle, clear, overlay };
}

function SelectionOverlay({ translation, book, chapter, selected, clear }: {
  translation: string; book: number; chapter: number; selected: number[]; clear: () => void;
}) {
  const t = useTheme();
  const { setHighlight, toggleBookmark, isBookmarked } = useStore();
  const { data } = useBible(translation);
  const [noteOpen, setNoteOpen] = useState(false);
  const [toast, showToast] = useToast();
  const sel = [...selected].sort((a, b) => a - b);
  const label = sel.length ? `${BOOKS[book].name} ${chapter}:${sel[0]}${sel.length > 1 ? `–${sel[sel.length - 1]}` : ''}` : '';
  const firstKey = sel.length ? refKey(book, chapter, sel[0]) : '';
  const bookmarked = !!firstKey && isBookmarked('bible', firstKey);

  return (
    <>
      {sel.length > 0 && (
        <View style={{ position: 'absolute', left: 12, right: 12, bottom: 12, backgroundColor: t.surface, borderRadius: RADIUS.lg, padding: 12, borderWidth: 1, borderColor: t.border, gap: 8, shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 16, shadowOffset: { width: 0, height: 4 }, elevation: 6 }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <T v="small" style={{ fontFamily: FONTS.uiBold }}>{label}</T>
            <IconButton name="close" label="Clear selection" size={18} onPress={clear} />
          </Row>
          <Row style={{ justifyContent: 'space-between' }}>
            <Row style={{ gap: 10 }}>
              {Object.entries(t.highlight).map(([name, colour]) => (
                <Pressable key={name} accessibilityLabel={`Highlight ${name}`} accessibilityRole="button"
                  onPress={() => { sel.forEach((v) => setHighlight(refKey(book, chapter, v), name)); clear(); showToast('Highlighted'); }}
                  style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: colour, borderWidth: 1, borderColor: t.border }} />
              ))}
              <Pressable accessibilityLabel="Remove highlight" accessibilityRole="button"
                onPress={() => { sel.forEach((v) => setHighlight(refKey(book, chapter, v))); clear(); showToast('Highlight removed'); }}
                style={{ width: 30, height: 30, borderRadius: 15, borderWidth: 1, borderColor: t.border, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="ban-outline" size={16} color={t.textSoft} />
              </Pressable>
            </Row>
            <Row style={{ gap: 2 }}>
              <IconButton name={bookmarked ? 'bookmark' : 'bookmark-outline'} label="Bookmark" active={bookmarked}
                onPress={() => {
                  const added = toggleBookmark({ kind: 'bible', key: firstKey, label, excerpt: getVerses(data, book, chapter)[sel[0] - 1] });
                  clear(); showToast(added ? 'Bookmarked' : 'Bookmark removed');
                }} />
              <IconButton name="create-outline" label="Add note" onPress={() => setNoteOpen(true)} />
            </Row>
          </Row>
        </View>
      )}
      <NoteSheet visible={noteOpen} onClose={() => { setNoteOpen(false); clear(); }} kind="bible" noteKey={firstKey} label={label} onSaved={showToast} />
      <Toast message={toast} />
    </>
  );
}
