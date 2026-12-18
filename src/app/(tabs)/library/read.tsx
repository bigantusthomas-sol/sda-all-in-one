import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { ScrollViewInstance, View } from 'react-native';
import { resourceById } from '../../../lib/content';
import { useStore } from '../../../lib/store';
import { EgwChapter, useEgw } from '../../../ui/egw';
import { Button, Header, IconButton, Row, Screen, T, useTheme } from '../../../ui/kit';
import { ReadingSettings } from '../../../ui/ReadingSettings';

export default function EgwReader() {
  const t = useTheme();
  const p = useLocalSearchParams<{ book: string; chapter: string; para?: string }>();
  const book = p.book!;
  const chapter = Number(p.chapter ?? 1);
  const target = p.para ? Number(p.para) : undefined;
  const { data } = useEgw(book);
  const { update, pushHistory } = useStore();
  const [aa, setAa] = useState(false);
  const scroll = useRef<ScrollViewInstance>(null);
  const res = resourceById(book);
  const total = data?.chapters.length ?? 0;
  const title = data?.chapters[chapter - 1]?.title ?? '';

  useEffect(() => {
    if (!data) return;
    if (!target) scroll.current?.scrollTo({ y: 0, animated: false });
    update((s) => ({ ...s, egwPositions: { ...s.egwPositions, [book]: chapter } }));
    pushHistory({ kind: 'egw', key: `${book}/${chapter}`, label: `${res?.title} · ${title}` });
  }, [book, chapter, !!data]); // eslint-disable-line react-hooks/exhaustive-deps

  const go = (c: number) => router.setParams({ chapter: String(c), para: '' });

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Header title={res?.title} subtitle={data ? `Chapter ${chapter} of ${total}` : undefined}
        right={<IconButton name="text-outline" label="Reading appearance" onPress={() => setAa(true)} />} />
      <Screen scrollRef={scroll} contentStyle={{ paddingHorizontal: 24 }}>
        <T v="label" faint style={{ textAlign: 'center' }}>Chapter {chapter}</T>
        <T v="readingTitle" style={{ textAlign: 'center', marginTop: 6, marginBottom: 20 }}>{title}</T>
        <EgwChapter bookId={book} chapter={chapter}
          onParaLayout={(pn, y) => { if (target && pn === target) setTimeout(() => scroll.current?.scrollTo({ y: Math.max(0, y + 40), animated: true }), 60); }} />
        {data && (
          <Row style={{ marginTop: 16, justifyContent: 'space-between' }}>
            <Button kind="secondary" icon="chevron-back" label="Previous" disabled={chapter <= 1} onPress={() => go(chapter - 1)} />
            <Button kind="secondary" icon="chevron-forward" label="Next" disabled={chapter >= total} onPress={() => go(chapter + 1)} />
          </Row>
        )}
      </Screen>
      <ReadingSettings visible={aa} onClose={() => setAa(false)} />
    </View>
  );
}
