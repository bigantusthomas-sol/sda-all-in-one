import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { EgwData, useResource } from '../lib/content';
import { useStore } from '../lib/store';
import { NoteSheet } from './NoteSheet';
import { IconButton, Loading, LoadError, Row, T, Toast, useTheme, useToast } from './kit';
import { FONTS, RADIUS } from './theme';

export const useEgw = (bookId: string) => useResource<EgwData>(bookId);

/** Reference key for a paragraph: book/chapter/paragraph (1-based), e.g. "ed/30/3". */
export const egwKey = (book: string, chapter: number, para: number) => `${book}/${chapter}/${para}`;

export function EgwChapter({ bookId, chapter, limit, onParaLayout }: {
  bookId: string; chapter: number; limit?: number; onParaLayout?: (para: number, y: number) => void;
}) {
  const t = useTheme();
  const { state, toggleBookmark, isBookmarked, noteFor, setHighlight } = useStore();
  const { data, error, loading } = useEgw(bookId);
  const [sel, setSel] = useState<number | null>(null);
  const [noteOpen, setNoteOpen] = useState(false);
  const [toast, showToast] = useToast();

  if (loading) return <Loading label="Opening book…" />;
  if (error) return <LoadError error={error} />;
  const ch = data!.chapters[chapter - 1];
  if (!ch) return <T v="body">Chapter not found.</T>;
  const paras = limit ? ch.paras.slice(0, limit) : ch.paras;
  const title = data!.meta.title;
  const key = sel ? egwKey(bookId, chapter, sel) : '';
  const label = sel ? `${title}, ch. ${chapter} “${ch.title}”, ¶${sel}` : '';
  const hlKey = (i: number) => `egw:${egwKey(bookId, chapter, i)}`;

  return (
    <View>
      {paras.map((b, i) => {
        const pn = i + 1;
        if (b.h) {
          return <T key={i} v="heading" onLayout={(e) => onParaLayout?.(pn, e.nativeEvent.layout.y)} style={{ marginTop: 18, marginBottom: 6, fontFamily: FONTS.readingBold, fontSize: 18 * t.scale }}>{b.h}</T>;
        }
        const isEpigraph = i === 0 && b.p === b.p?.toUpperCase();
        const hl = state.highlights[hlKey(pn)];
        const marked = isBookmarked('egw', egwKey(bookId, chapter, pn));
        const noted = !!noteFor('egw', egwKey(bookId, chapter, pn));
        return (
          <Pressable key={i} onPress={() => setSel(sel === pn ? null : pn)} onLayout={(e) => onParaLayout?.(pn, e.nativeEvent.layout.y)}
            accessibilityLabel={`Paragraph ${pn}`} accessibilityState={{ selected: sel === pn }}
            style={{ marginBottom: 14, paddingHorizontal: 8, marginHorizontal: -8, paddingVertical: 2, borderRadius: 6, backgroundColor: hl ? t.highlight[hl] : 'transparent', borderLeftWidth: sel === pn ? 3 : 0, borderLeftColor: t.accent }}>
            <T v="reading" soft={isEpigraph} style={isEpigraph ? { fontFamily: FONTS.readingItalic, textAlign: 'center', fontSize: 15 * t.scale, letterSpacing: 0.4 } : undefined}>
              {isEpigraph ? b.p!.toLowerCase().replace(/(^|[.!?“"]\s*)([a-z])/g, (m) => m.toUpperCase()) : b.p}
              {(marked || noted) && <T v="reading" color={t.accent}>{'  '}{marked ? '◆' : ''}{noted ? ' ✎' : ''}</T>}
            </T>
          </Pressable>
        );
      })}
      {sel !== null && (
        <View style={{ backgroundColor: t.surface, borderRadius: RADIUS.lg, padding: 10, borderWidth: 1, borderColor: t.border, marginBottom: 16 }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <T v="small" style={{ fontFamily: FONTS.uiBold, flex: 1 }} numberOfLines={1}>¶{sel} selected</T>
            <Row style={{ gap: 2 }}>
              {Object.entries(t.highlight).slice(0, 2).map(([name, colour]) => (
                <Pressable key={name} accessibilityRole="button" accessibilityLabel={`Highlight ${name}`}
                  onPress={() => { setHighlight(hlKey(sel), state.highlights[hlKey(sel)] === name ? undefined : name); setSel(null); showToast('Highlight updated'); }}
                  style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: colour, marginHorizontal: 4, borderWidth: 1, borderColor: t.border }} />
              ))}
              <IconButton name={isBookmarked('egw', key) ? 'bookmark' : 'bookmark-outline'} label="Bookmark" active={isBookmarked('egw', key)}
                onPress={() => { const added = toggleBookmark({ kind: 'egw', key, label, excerpt: ch.paras[sel - 1]?.p?.slice(0, 160) }); setSel(null); showToast(added ? 'Bookmarked' : 'Bookmark removed'); }} />
              <IconButton name="create-outline" label="Add note" onPress={() => setNoteOpen(true)} />
              <IconButton name="close" label="Clear" onPress={() => setSel(null)} />
            </Row>
          </Row>
        </View>
      )}
      <NoteSheet visible={noteOpen} onClose={() => { setNoteOpen(false); setSel(null); }} kind="egw" noteKey={key} label={label} onSaved={showToast} />
      <Toast message={toast} />
    </View>
  );
}
