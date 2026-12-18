import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { openTarget } from '../lib/navigate';
import { Hit, Module, Results, searchAll } from '../lib/search';
import { useStore } from '../lib/store';
import { Chip, IconButton, IconName, Loading, OfflinePill, Row, T, useTheme } from '../ui/kit';
import { useOnline } from '../lib/content';
import { FONTS, RADIUS } from '../ui/theme';

const GROUPS: { key: Module; label: string; icon: IconName }[] = [
  { key: 'bible', label: 'Bible', icon: 'book-outline' },
  { key: 'lessons', label: 'Sabbath School', icon: 'school-outline' },
  { key: 'hymns', label: 'Hymnal', icon: 'musical-notes-outline' },
  { key: 'egw', label: 'Ellen G. White', icon: 'library-outline' },
];
const SUGGESTIONS = ['faith', 'John 3:16', '405', 'Sabbath', 'grace', 'prayer'];

export default function Search() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const online = useOnline();
  const { state, setBible } = useStore();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<Module | 'all'>('all');
  const [found, setFound] = useState<{ key: string; r: Results } | null>(null);
  const [expanded, setExpanded] = useState<Module | null>(null);
  const seq = useRef(0);

  useEffect(() => {
    const id = ++seq.current;
    if (!q.trim()) return;
    const key = `${state.settings.translation}|${q}`;
    const timer = setTimeout(() => {
      searchAll(q, state.settings.translation).then((r) => { if (id === seq.current) { setFound({ key, r }); setExpanded(null); } });
    }, 220);
    return () => clearTimeout(timer);
  }, [q, state.settings.translation]);

  const open = (h: Hit) => openTarget(h.target, setBible);
  const active = q.trim() ? `${state.settings.translation}|${q}` : '';
  const res = active && found?.key === active ? found.r : null;
  const busy = !!active && !res;
  const total = res ? GROUPS.reduce((n, g) => n + res.groups[g.key].total, 0) : 0;

  return (
    <View style={{ flex: 1, backgroundColor: t.bg, paddingTop: insets.top + 8 }}>
      <Row style={{ paddingHorizontal: 12, gap: 6 }}>
        <IconButton name="chevron-back" label="Back" onPress={() => (router.canGoBack() ? router.back() : router.navigate('/'))} />
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: t.surface, borderRadius: RADIUS.pill, paddingHorizontal: 14, height: 46, borderWidth: 1, borderColor: t.border }}>
          <Ionicons name="search" size={18} color={t.textFaint} />
          <TextInput autoFocus value={q} onChangeText={setQ} placeholder="Search Bible, lessons, hymns, EGW" placeholderTextColor={t.textFaint}
            accessibilityLabel="Search everything" returnKeyType="search"
            style={{ flex: 1, fontFamily: FONTS.ui, fontSize: 16, color: t.text, height: 46 }} />
          {!!q && <IconButton name="close-circle" label="Clear search" size={18} color={t.textFaint} onPress={() => setQ('')} />}
        </View>
        {!online && <OfflinePill />}
      </Row>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, flexShrink: 0, minHeight: 58 }} contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 12, gap: 8, alignItems: "center" }}>
        <Chip label={`All${res ? ` ${total}` : ''}`} active={filter === 'all'} onPress={() => setFilter('all')} />
        {GROUPS.map((g) => <Chip key={g.key} label={`${g.label}${res ? ` ${res.groups[g.key].total}` : ''}`} active={filter === g.key} onPress={() => setFilter(g.key)} />)}
      </ScrollView>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        {!q.trim() && (
          <View style={{ marginTop: 8 }}>
            <T v="label" faint style={{ marginBottom: 10 }}>Try</T>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {SUGGESTIONS.map((s) => <Chip key={s} label={s} icon="search" onPress={() => setQ(s)} />)}
            </View>
            <T v="small" faint style={{ marginTop: 18 }}>Type a word, a Bible reference like “Rom 8:28”, or a hymn number. Search works offline over downloaded content.</T>
          </View>
        )}
        {busy && <Loading label="Searching all libraries…" />}
        {!busy && res && (
          <>
            {res.direct.map((h) => (
              <Pressable key={h.id} onPress={() => open(h)} accessibilityRole="button"
                style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, marginBottom: 10, borderRadius: RADIUS.md, backgroundColor: pressed ? t.accent : t.accentSoft })}>
                <Ionicons name={h.module === 'hymns' ? 'musical-notes' : 'arrow-forward-circle'} size={24} color={t.accent} />
                <View style={{ flex: 1 }}>
                  <T v="heading" color={t.accent}>{h.title}</T>
                  <T v="small" soft numberOfLines={1}>{h.snippet}</T>
                </View>
              </Pressable>
            ))}
            {total === 0 && res.direct.length === 0 && <T v="body" faint style={{ textAlign: 'center', marginTop: 30 }}>No results for “{res.query}”.</T>}
            {GROUPS.filter((g) => filter === 'all' || filter === g.key).map((g) => {
              const grp = res.groups[g.key];
              if (!grp.total) return null;
              const showAll = filter === g.key || expanded === g.key;
              const hits = showAll ? grp.hits : grp.hits.slice(0, 3);
              return (
                <View key={g.key} style={{ marginTop: 14 }}>
                  <Row style={{ marginBottom: 6 }}>
                    <Ionicons name={g.icon} size={16} color={t.accent} />
                    <T v="label" color={t.accent} style={{ flex: 1 }}>{g.label}</T>
                    <T v="small" faint>{grp.total}{grp.total > grp.hits.length ? ` (showing ${grp.hits.length})` : ''}</T>
                  </Row>
                  {hits.map((h) => <ResultRow key={h.id} hit={h} query={res.query} onPress={() => open(h)} />)}
                  {!showAll && grp.hits.length > 3 && (
                    <Pressable onPress={() => setExpanded(g.key)} accessibilityRole="button" style={{ paddingVertical: 8 }}>
                      <Text style={{ fontFamily: FONTS.uiMedium, color: t.link }}>Show more {g.label} results</Text>
                    </Pressable>
                  )}
                </View>
              );
            })}
            {res.skipped.length > 0 && <T v="small" faint style={{ marginTop: 20 }}>Not searched (not downloaded): {res.skipped.join(', ')}</T>}
          </>
        )}
      </ScrollView>
    </View>
  );
}

function ResultRow({ hit, query, onPress }: { hit: Hit; query: string; onPress: () => void }) {
  const t = useTheme();
  const re = new RegExp(`(${query.trim().split(/\s+/).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\W+')})`, 'ig');
  const parts = hit.snippet.split(re);
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => ({ paddingVertical: 10, paddingHorizontal: 12, marginBottom: 6, borderRadius: 12, backgroundColor: pressed ? t.surfaceAlt : t.surface, borderWidth: 1, borderColor: t.border })}>
      <T v="small" style={{ fontFamily: FONTS.uiBold }}>{hit.title}</T>
      <Text style={{ fontFamily: FONTS.reading, fontSize: 15, lineHeight: 22, color: t.textSoft, marginTop: 2 }} numberOfLines={3}>
        {parts.map((p, i) => (i % 2 === 1 ? <Text key={i} style={{ backgroundColor: t.highlight.yellow, color: t.text }}>{p}</Text> : <Text key={i}>{p}</Text>))}
      </Text>
    </Pressable>
  );
}
