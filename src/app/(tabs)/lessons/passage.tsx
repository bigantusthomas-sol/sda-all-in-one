import { router, useLocalSearchParams } from 'expo-router';
import React, { useRef, useState } from 'react';
import { ScrollViewInstance, View } from 'react-native';
import { BOOKS, formatRef, parseRef } from '../../../content/books';
import { useStore } from '../../../lib/store';
import { ChapterView, useVerseSelection } from '../../../ui/bible';
import { Button, Empty, Header, Row, Screen, T, useTheme } from '../../../ui/kit';
import { TranslationPill, TranslationSheet } from '../../../ui/TranslationSheet';

/**
 * "Peek" Bible passage opened from a lesson (PRD §6.16, §11). It is pushed onto the Lessons stack,
 * so Back returns to the lesson exactly where the reader left it. The whole chapter is shown with
 * the referenced verses tinted, and "Open in Bible" moves to the Bible tab at that passage.
 */
export default function Passage() {
  const t = useTheme();
  const { ref } = useLocalSearchParams<{ ref: string }>();
  const r = parseRef(ref ?? '');
  const { state, setBible, setSettings } = useStore();
  const [translation, setTranslation] = useState(state.settings.translation);
  const [trOpen, setTrOpen] = useState(false);
  const scroll = useRef<ScrollViewInstance>(null);
  const sel = useVerseSelection(translation, r?.book ?? 0, r?.chapter ?? 1);

  // The React Compiler memoises this; no manual useCallback needed.
  const target = r?.verse;
  const onVerseLayout = (v: number, y: number) => {
    if (target && v === target) setTimeout(() => scroll.current?.scrollTo({ y: Math.max(0, y + 70), animated: false }), 30);
  };

  if (!r) return <View style={{ flex: 1, backgroundColor: t.bg }}><Header title={ref} /><Empty icon="book-outline" title="Couldn’t read this reference" body={ref} /></View>;

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Header title={formatRef(r)} subtitle="From your lesson · Back returns to it"
        right={<TranslationPill id={translation} onPress={() => setTrOpen(true)} />} />
      <Screen scrollRef={scroll} contentStyle={{ paddingHorizontal: 24, paddingBottom: 140 }}>
        <T v="readingTitle" style={{ textAlign: 'center', marginTop: 4, marginBottom: 18 }}>{BOOKS[r.book].name} {r.chapter}</T>
        <ChapterView translation={translation} book={r.book} chapter={r.chapter}
          focus={r.verse ? { from: r.verse, to: r.verseEnd ?? r.verse } : undefined}
          selected={sel.selected} onToggle={sel.toggle} onVerseLayout={onVerseLayout} />
        <Row style={{ marginTop: 24, gap: 10 }}>
          <Button kind="secondary" icon="arrow-back" label="Back to lesson" onPress={() => router.back()} style={{ flex: 1 }} />
          <Button icon="book" label="Open in Bible" style={{ flex: 1 }}
            onPress={() => { setSettings({ translation }); setBible({ book: r.book, chapter: r.chapter, verse: r.verse }); router.navigate('/bible'); }} />
        </Row>
      </Screen>
      {sel.overlay}
      <TranslationSheet visible={trOpen} onClose={() => setTrOpen(false)} value={translation} onChange={setTranslation} />
    </View>
  );
}
