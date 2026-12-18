import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { FlatList, Platform, Pressable, Text, TextInput, View } from 'react-native';
import { HYMN_COUNT, HYMNAL_META, HYMNS, hymnByNumber } from '../../../content/hymns';
import { useStore } from '../../../lib/store';
import { Button, Chip, Header, IconButton, ListItem, Row, Segmented, T, useTheme } from '../../../ui/kit';
import { FONTS, RADIUS } from '../../../ui/theme';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];

export default function Hymnal() {
  const t = useTheme();
  const params = useLocalSearchParams<{ mode?: string }>();
  const [mode, setMode] = useState<'number' | 'browse'>(params.mode === 'browse' ? 'browse' : 'number');
  const [num, setNum] = useState('');
  const hymn = num ? hymnByNumber(Number(num)) : undefined;

  const open = (n = Number(num)) => { if (hymnByNumber(n)) { router.push(`/hymnal/${n}`); setNum(''); } };
  const press = (k: string) => {
    if (k === 'C') return setNum('');
    if (k === '⌫') return setNum((s) => s.slice(0, -1));
    setNum((s) => (s.length >= 3 ? s : (s + k).replace(/^0+/, '')));
  };

  // Physical keyboard support on web: type digits, Enter opens.
  useEffect(() => {
    if (Platform.OS !== 'web' || mode !== 'number') return;
    const h = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT' || (e.target as HTMLElement)?.tagName === 'TEXTAREA') return;
      if (/^[0-9]$/.test(e.key)) press(e.key);
      else if (e.key === 'Backspace') press('⌫');
      else if (e.key === 'Escape') press('C');
      else if (e.key === 'Enter') setNum((s) => { if (hymnByNumber(Number(s))) { router.push(`/hymnal/${Number(s)}`); return ''; } return s; });
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [mode]);

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Header back={false} title="Hymnal" subtitle={`${HYMNAL_META.short} · ${HYMN_COUNT} hymns`}
        right={<IconButton name="search" label="Search" onPress={() => router.push('/search')} />} />
      <View style={{ paddingHorizontal: 20, paddingTop: 12 }}>
        <Segmented options={[{ key: 'number', label: 'Hymn number' }, { key: 'browse', label: 'Browse' }]} value={mode} onChange={setMode} />
      </View>
      {mode === 'number' ? (
        <View style={{ flex: 1, paddingHorizontal: 20, paddingBottom: 16, justifyContent: 'space-between' }}>
          <View style={{ alignItems: 'center', paddingTop: 28, minHeight: 150 }}>
            <Text accessibilityLiveRegion="polite" style={{ fontFamily: FONTS.display, fontSize: 72, lineHeight: 84, color: num ? t.accent : t.c.outlineVariant, letterSpacing: 2 }}>
              {num || '—'}
            </Text>
            <View style={{ minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
              {num ? (
                hymn ? <T v="title" style={{ textAlign: 'center', fontSize: 20 }}>{hymn.title}</T>
                  : <T v="body" faint>No hymn {num} in Christ in Song</T>
              ) : <T v="body" faint>Type a hymn number</T>}
            </View>
          </View>
          <View style={{ gap: 10 }}>
            {[0, 1, 2, 3].map((r) => (
              <View key={r} style={{ flexDirection: 'row', gap: 10 }}>
                {KEYS.slice(r * 3, r * 3 + 3).map((k) => (
                  <Pressable key={k} onPress={() => press(k)} accessibilityRole="button"
                    accessibilityLabel={k === '⌫' ? 'Delete' : k === 'C' ? 'Clear' : k}
                    style={({ pressed }) => ({ flex: 1, height: 58, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center', backgroundColor: pressed ? t.accentSoft : k === 'C' || k === '⌫' ? 'transparent' : t.surface })}>
                    {k === '⌫' ? <Ionicons name="backspace-outline" size={24} color={t.text} />
                      : <Text style={{ fontFamily: k === 'C' ? FONTS.uiMedium : FONTS.uiBold, fontSize: k === 'C' ? 16 : 24, color: k === 'C' ? t.textSoft : t.text }}>{k}</Text>}
                  </Pressable>
                ))}
              </View>
            ))}
            <Button label={hymn ? `Open hymn ${hymn.number}` : 'Open hymn'} icon="musical-notes" disabled={!hymn} onPress={() => open()} style={{ marginTop: 4, height: 54 }} />
          </View>
        </View>
      ) : <Browse />}
    </View>
  );
}

function Browse() {
  const t = useTheme();
  const { state } = useStore();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<'all' | 'fav' | 'recent'>('all');
  const recent = state.history.filter((h) => h.kind === 'hymn').map((h) => Number(h.key));
  const list = useMemo(() => {
    let l = HYMNS;
    if (filter === 'fav') l = state.favouriteHymns.map((n) => hymnByNumber(n)!).filter(Boolean);
    if (filter === 'recent') l = recent.map((n) => hymnByNumber(n)!).filter(Boolean);
    const s = q.trim().toLowerCase();
    if (!s) return l.map((h) => ({ h, line: h.verses[0][0] }));
    return l.flatMap((h) => {
      if (String(h.number) === s || h.title.toLowerCase().includes(s)) return [{ h, line: h.verses[0][0] }];
      const line = [...h.verses.flat(), ...(h.refrain ?? [])].find((x) => x.toLowerCase().includes(s));
      return line ? [{ h, line }] : h.topics.some((x) => x.toLowerCase().includes(s)) ? [{ h, line: `Topic: ${h.topics.join(', ')}` }] : [];
    });
  }, [q, filter, state.favouriteHymns, state.history]); // eslint-disable-line react-hooks/exhaustive-deps

  const header = (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: t.surface, borderRadius: RADIUS.pill, paddingHorizontal: 14, height: 44, borderWidth: 1, borderColor: t.border }}>
        <Ionicons name="search" size={18} color={t.textFaint} />
        <TextInput value={q} onChangeText={setQ} placeholder="Number, title, lyrics or topic" placeholderTextColor={t.textFaint} accessibilityLabel="Search hymns"
          style={{ flex: 1, fontFamily: FONTS.ui, fontSize: 16, color: t.text, height: 44 }} />
        {!!q && <IconButton name="close-circle" label="Clear" size={18} onPress={() => setQ('')} color={t.textFaint} />}
      </View>
      <Row style={{ marginTop: 12, marginBottom: 6 }}>
        <Chip label="All" active={filter === 'all'} onPress={() => setFilter('all')} />
        <Chip label={`Favourites (${state.favouriteHymns.length})`} icon="heart" active={filter === 'fav'} onPress={() => setFilter('fav')} />
        <Chip label="Recent" icon="time-outline" active={filter === 'recent'} onPress={() => setFilter('recent')} />
      </Row>
      {list.length > 0 && <T v="small" faint style={{ marginBottom: 4 }}>{list.length} {list.length === 1 ? 'hymn' : 'hymns'}</T>}
    </View>
  );

  // Virtualised: only the rows on screen are rendered, so 947 hymns scroll smoothly.
  return (
    <FlatList
      data={list}
      keyExtractor={(x) => String(x.h.number)}
      ListHeaderComponent={header}
      ListEmptyComponent={<T v="body" faint style={{ marginTop: 24, textAlign: 'center' }}>{filter === 'fav' ? 'No favourites yet. Tap the heart on a hymn.' : filter === 'recent' ? 'Hymns you open will appear here.' : 'No hymns match.'}</T>}
      keyboardShouldPersistTaps="handled"
      initialNumToRender={14}
      windowSize={7}
      style={{ flex: 1, backgroundColor: t.bg }}
      contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
      renderItem={({ item: { h, line } }) => (
        <ListItem title={h.title} subtitle={line} onPress={() => router.push(`/hymnal/${h.number}`)}
          left={<View style={{ width: 46, height: 46, borderRadius: 12, backgroundColor: t.accentSoft, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontFamily: FONTS.uiBold, fontSize: 15, color: t.onAccentSoft }}>{h.number}</Text></View>}
          right={state.favouriteHymns.includes(h.number) ? <Ionicons name="heart" size={16} color={t.danger} /> : undefined} />
      )}
    />
  );
}
