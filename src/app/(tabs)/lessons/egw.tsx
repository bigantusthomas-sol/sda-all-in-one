import { router, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { View } from 'react-native';
import { resourceById } from '../../../lib/content';
import { useStore } from '../../../lib/store';
import { Button, Header, Row, Screen, T, useTheme } from '../../../ui/kit';
import { EgwChapter, useEgw } from '../../../ui/egw';

/** EGW reading opened from a lesson: stacked on Lessons so Back returns to the lesson (PRD §6.19). */
export default function LessonEgw() {
  const t = useTheme();
  const { book, chapter } = useLocalSearchParams<{ book: string; chapter: string }>();
  const ch = Number(chapter ?? 1);
  const { data } = useEgw(book ?? 'ed');
  const { update } = useStore();
  const title = data?.chapters[ch - 1]?.title;
  const res = resourceById(book ?? 'ed');

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Header title={res?.title ?? 'Ellen G. White'} subtitle={title ? `Chapter ${ch}: ${title}` : undefined} />
      <Screen contentStyle={{ paddingHorizontal: 24 }}>
        <T v="label" faint style={{ textAlign: 'center' }}>Chapter {ch}</T>
        <T v="readingTitle" style={{ textAlign: 'center', marginTop: 6, marginBottom: 20 }}>{title ?? ''}</T>
        <EgwChapter bookId={book ?? 'ed'} chapter={ch} />
        {data && (
          <View style={{ marginTop: 8, padding: 14, backgroundColor: t.surfaceAlt, borderRadius: 12 }}>
            <T v="small" soft>Source: {data.meta.title}, {data.meta.edition}. {data.meta.source}. Public domain.</T>
          </View>
        )}
        <Row style={{ marginTop: 20, gap: 10 }}>
          <Button kind="secondary" icon="arrow-back" label="Back to lesson" onPress={() => router.back()} style={{ flex: 1 }} />
          <Button icon="library" label="Open in Library" style={{ flex: 1 }}
            onPress={() => { update((s) => ({ ...s, egwPositions: { ...s.egwPositions, [book!]: ch } })); router.navigate({ pathname: '/library/read', params: { book: book!, chapter: ch } }); }} />
        </Row>
      </Screen>
    </View>
  );
}
