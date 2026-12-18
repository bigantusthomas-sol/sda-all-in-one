import React, { useState } from 'react';
import { View } from 'react-native';
import { BOOKS } from '../../../content/books';
import { useStore } from '../../../lib/store';
import { getVerses, useBible } from '../../../ui/bible';
import { Header, Loading, LoadError, Row, Screen, T, useTheme } from '../../../ui/kit';
import { FONTS } from '../../../ui/theme';
import { TranslationPill, TranslationSheet } from '../../../ui/TranslationSheet';

/** Side-by-side comparison (PRD §6.14). Stacked per verse so it stays readable on phones. */
export default function Compare() {
  const t = useTheme();
  const { state, setSettings } = useStore();
  const { book, chapter } = state.bible;
  const a = state.settings.translation;
  const b = state.settings.compareWith === a ? (a === 'kjv' ? 'asv' : 'kjv') : state.settings.compareWith;
  const A = useBible(a);
  const B = useBible(b);
  const [pick, setPick] = useState<'a' | 'b' | null>(null);

  const body = () => {
    if (A.loading || B.loading) return <Loading label="Loading translations…" />;
    if (A.error) return <LoadError error={A.error} />;
    if (B.error) return <LoadError error={B.error} />;
    const va = getVerses(A.data, book, chapter);
    const vb = getVerses(B.data, book, chapter);
    return va.map((text, i) => (
      <View key={i} style={{ paddingVertical: 12, borderBottomWidth: 1, borderColor: t.border, gap: 8 }}>
        <T v="label" color={t.accent}>Verse {i + 1}</T>
        <Row style={{ alignItems: 'flex-start', gap: 10 }}>
          <T v="small" style={{ fontFamily: FONTS.uiBold, width: 34 }} faint>{a.toUpperCase()}</T>
          <T v="reading" style={{ flex: 1, fontSize: 16 * t.scale, lineHeight: 25 * t.scale }}>{text}</T>
        </Row>
        <Row style={{ alignItems: 'flex-start', gap: 10 }}>
          <T v="small" style={{ fontFamily: FONTS.uiBold, width: 34 }} faint>{b.toUpperCase()}</T>
          <T v="reading" soft style={{ flex: 1, fontSize: 16 * t.scale, lineHeight: 25 * t.scale }}>{vb[i] ?? '—'}</T>
        </Row>
      </View>
    ));
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Header title={`Compare · ${BOOKS[book].name} ${chapter}`}
        right={<Row style={{ gap: 6 }}><TranslationPill id={a} onPress={() => setPick('a')} /><T v="small" faint>vs</T><TranslationPill id={b} onPress={() => setPick('b')} /></Row>} />
      <Screen>{body()}</Screen>
      <TranslationSheet visible={pick !== null} onClose={() => setPick(null)} title={pick === 'a' ? 'Main translation' : 'Compare with'}
        value={pick === 'a' ? a : b}
        onChange={(id) => setSettings(pick === 'a' ? { translation: id } : { compareWith: id })} />
    </View>
  );
}
