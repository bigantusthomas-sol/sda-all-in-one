import { router, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { Text, View } from 'react-native';
import { resourceById } from '../../../lib/content';
import { useStore } from '../../../lib/store';
import { useEgw } from '../../../ui/egw';
import { Button, Header, ListItem, Loading, LoadError, Screen, T, useTheme } from '../../../ui/kit';
import { FONTS } from '../../../ui/theme';

export default function BookChapters() {
  const t = useTheme();
  const { book } = useLocalSearchParams<{ book: string }>();
  const { data, error, loading } = useEgw(book!);
  const { state } = useStore();
  const res = resourceById(book!);
  const pos = state.egwPositions[book!];
  const open = (chapter: number) => router.push({ pathname: '/library/read', params: { book: book!, chapter } });

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Header title={res?.title} subtitle={res?.subtitle} />
      {loading ? <Loading label="Opening book…" /> : error ? <LoadError error={error} /> : (
        <Screen>
          <Button icon="book-outline" label={pos ? `Continue reading · chapter ${pos}` : 'Start reading'} onPress={() => open(pos ?? 1)} />
          <T v="label" faint style={{ marginTop: 24, marginBottom: 8 }}>{data!.chapters.length} chapters</T>
          {data!.chapters.map((c, i) => (
            <ListItem key={i} title={c.title} subtitle={`${c.paras.filter((p) => p.p).length} paragraphs`} onPress={() => open(i + 1)}
              left={<Text style={{ width: 28, fontFamily: FONTS.uiBold, color: i + 1 === pos ? t.accent : t.textFaint, textAlign: 'right' }}>{i + 1}</Text>} />
          ))}
          <T v="small" faint style={{ marginTop: 16 }}>{data!.meta.edition} · {data!.meta.source} · Public domain · Imported {data!.meta.importedOn}</T>
        </Screen>
      )}
    </View>
  );
}
