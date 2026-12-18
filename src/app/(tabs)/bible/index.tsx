import { router, useFocusEffect } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollViewInstance, View } from 'react-native';
import { BOOKS } from '../../../content/books';
import { useStore } from '../../../lib/store';
import { ChapterView, useVerseSelection } from '../../../ui/bible';
import { Button, Header, IconButton, Row, Screen, T, useTheme } from '../../../ui/kit';
import { MarkChapterRead } from '../../../ui/MarkChapterRead';
import { ReadingSettings } from '../../../ui/ReadingSettings';
import { TranslationPill, TranslationSheet } from '../../../ui/TranslationSheet';

export default function BibleReader() {
  const t = useTheme();
  const { state, setBible, setSettings, pushHistory } = useStore();
  const { book, chapter, verse } = state.bible;
  const translation = state.settings.translation;
  const [aa, setAa] = useState(false);
  const [trOpen, setTrOpen] = useState(false);
  const scroll = useRef<ScrollViewInstance>(null);
  const positions = useRef<Record<number, number>>({});
  const sel = useVerseSelection(translation, book, chapter);
  const name = BOOKS[book].name;

  useEffect(() => {
    positions.current = {};
    sel.clear();
    if (!verse) scroll.current?.scrollTo({ y: 0, animated: false });
    pushHistory({ kind: 'bible', key: `${book}.${chapter}`, label: `${name} ${chapter}` });
  }, [book, chapter]); // eslint-disable-line react-hooks/exhaustive-deps

  // Jump to a requested verse once its row has been laid out.
  const onVerseLayout = useCallback((v: number, y: number) => {
    positions.current[v] = y;
    if (verse && v === verse) {
      setTimeout(() => scroll.current?.scrollTo({ y: Math.max(0, y - 80), animated: true }), 50);
    }
  }, [verse]);

  useFocusEffect(useCallback(() => () => {
    // Leaving the tab: forget the one-off verse target so returning doesn't jump again.
    if (verse) setBible({ book, chapter });
  }, [verse, book, chapter, setBible]));

  const go = (delta: number) => {
    let b = book;
    let c = chapter + delta;
    if (c < 1) { if (b === 0) return; b -= 1; c = BOOKS[b].chapters; }
    if (c > BOOKS[b].chapters) { if (b === 65) return; b += 1; c = 1; }
    setBible({ book: b, chapter: c });
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Header
        back={false}
        title={`${name} ${chapter}`}
        onTitlePress={() => router.push('/bible/books')}
        right={
          <Row style={{ gap: 2 }}>
            <TranslationPill id={translation} onPress={() => setTrOpen(true)} />
            <IconButton name="git-compare-outline" label="Compare translations" onPress={() => router.push('/bible/compare')} />
            <IconButton name="text-outline" label="Reading appearance" onPress={() => setAa(true)} />
            <IconButton name="search" label="Search" onPress={() => router.push('/search')} />
          </Row>
        }
      />
      <Screen scrollRef={scroll} contentStyle={{ paddingHorizontal: 24, paddingBottom: 140 }}>
        <T v="label" faint style={{ textAlign: 'center', marginTop: 8 }}>{translation.toUpperCase()}</T>
        <T v="readingTitle" style={{ textAlign: 'center', marginTop: 6, marginBottom: 20 }}>{name} {chapter}</T>
        <ChapterView translation={translation} book={book} chapter={chapter}
          focus={verse ? { from: verse, to: verse } : undefined}
          selected={sel.selected} onToggle={sel.toggle} onVerseLayout={onVerseLayout} />
        <MarkChapterRead book={book} chapter={chapter} />
        <Row style={{ marginTop: 16, justifyContent: 'space-between' }}>
          <Button kind="secondary" icon="chevron-back" label="Previous" onPress={() => go(-1)} disabled={book === 0 && chapter === 1} />
          <Button kind="secondary" label="Next" icon="chevron-forward" onPress={() => go(1)} disabled={book === 65 && chapter === 22} />
        </Row>
      </Screen>
      {sel.overlay}
      <ReadingSettings visible={aa} onClose={() => setAa(false)} />
      <TranslationSheet visible={trOpen} onClose={() => setTrOpen(false)} value={translation} onChange={(id) => setSettings({ translation: id })} />
    </View>
  );
}
