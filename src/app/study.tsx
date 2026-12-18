import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { BOOKS } from '../content/books';
import { hymnByNumber } from '../content/hymns';
import { openTarget, targetFor } from '../lib/navigate';
import { Kind, useStore } from '../lib/store';
import { Button, Card, Chip, Empty, Header, IconButton, IconName, ListItem, Row, Screen, T, useTheme } from '../ui/kit';
import { FONTS } from '../ui/theme';

type Tab = 'notes' | 'bookmarks' | 'highlights' | 'hymns' | 'history';
const KIND_ICON: Record<Kind, IconName> = { bible: 'book-outline', lesson: 'school-outline', hymn: 'musical-notes-outline', egw: 'library-outline' };
const KIND_LABEL: Record<Kind, string> = { bible: 'Bible', lesson: 'Sabbath School', hymn: 'Hymn', egw: 'Ellen G. White' };

export default function Study() {
  const t = useTheme();
  const { state, setBible, deleteNote, toggleBookmark, toggleFavouriteHymn } = useStore();
  const [tab, setTab] = useState<Tab>('notes');
  const go = (kind: Kind, key: string) => { const tg = targetFor(kind, key); if (tg) openTarget(tg, setBible); };
  const highlights = Object.entries(state.highlights);
  const counts: Record<Tab, number> = { notes: state.notes.length, bookmarks: state.bookmarks.length, highlights: highlights.length, hymns: state.favouriteHymns.length, history: state.history.length };
  const when = (ms: number) => new Date(ms).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Header title="My Study" subtitle="Saved on this device · Guest" />
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingVertical: 12, gap: 8 }}>
          {(['notes', 'bookmarks', 'highlights', 'hymns', 'history'] as Tab[]).map((k) => (
            <Chip key={k} label={`${k === 'hymns' ? 'Favourite hymns' : k[0].toUpperCase() + k.slice(1)} ${counts[k]}`} active={tab === k} onPress={() => setTab(k)} />
          ))}
        </ScrollView>
      </View>
      <Screen contentStyle={{ paddingTop: 4 }}>
        {tab === 'notes' && (state.notes.length === 0
          ? <Empty icon="create-outline" title="No notes yet" body="Tap a verse, paragraph, hymn or lesson and choose the note icon. Notes can link to any of the four libraries." />
          : state.notes.map((n) => (
            <Card key={n.id} style={{ marginBottom: 10 }} onPress={() => go(n.kind, n.key)}>
              <Row style={{ justifyContent: 'space-between' }}>
                <Row style={{ flex: 1 }}><Ionicons name={KIND_ICON[n.kind]} size={15} color={t.accent} /><T v="small" style={{ fontFamily: FONTS.uiBold, flex: 1 }} numberOfLines={1}>{n.label}</T></Row>
                <T v="small" faint>{when(n.updatedAt)}</T>
                <IconButton name="trash-outline" label="Delete note" size={18} onPress={() => deleteNote(n.id)} />
              </Row>
              <T v="body" style={{ fontFamily: FONTS.reading, marginTop: 4 }} numberOfLines={5}>{n.text}</T>
            </Card>
          )))}

        {tab === 'bookmarks' && (state.bookmarks.length === 0
          ? <Empty icon="bookmark-outline" title="No bookmarks yet" body="Bookmark Bible verses, lesson days and Ellen G. White passages to find them here." />
          : state.bookmarks.map((b) => (
            <ListItem key={b.id} title={b.label} subtitle={`${KIND_LABEL[b.kind]}${b.excerpt ? ' · ' + b.excerpt : ''}`} numberOfLines={2} onPress={() => go(b.kind, b.key)}
              left={<Ionicons name={KIND_ICON[b.kind]} size={20} color={t.accent} />}
              right={<IconButton name="bookmark" label="Remove bookmark" active onPress={() => toggleBookmark(b)} />} />
          )))}

        {tab === 'highlights' && (highlights.length === 0
          ? <Empty icon="color-fill-outline" title="No highlights yet" body="Tap verses in the Bible or paragraphs in the Library and pick a colour." />
          : highlights.map(([key, colour]) => {
            const isEgw = key.startsWith('egw:');
            const label = isEgw ? `EGW · ${key.slice(4)}` : (() => { const [b, c, v] = key.split('.').map(Number); return `${BOOKS[b].name} ${c}:${v}`; })();
            return (
              <ListItem key={key} title={label} onPress={() => go(isEgw ? 'egw' : 'bible', isEgw ? key.slice(4) : key)}
                left={<View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: t.highlight[colour] }} />} />
            );
          }))}

        {tab === 'hymns' && (state.favouriteHymns.length === 0
          ? <Empty icon="heart-outline" title="No favourite hymns" body="Tap the heart on any hymn." action="Open hymnal" onAction={() => router.navigate('/hymnal')} />
          : state.favouriteHymns.map((n) => {
            const h = hymnByNumber(n);
            return h ? <ListItem key={n} title={`${n} · ${h.title}`} subtitle={h.author ?? h.firstLine} onPress={() => router.push(`/hymnal/${n}`)}
              left={<Ionicons name="musical-notes" size={20} color={t.accent} />}
              right={<IconButton name="heart" label="Remove favourite" color={t.danger} onPress={() => toggleFavouriteHymn(n)} />} /> : null;
          }))}

        {tab === 'history' && (state.history.length === 0
          ? <Empty icon="time-outline" title="Nothing yet" body="Everything you open appears here." />
          : state.history.map((h) => (
            <ListItem key={`${h.kind}:${h.key}`} title={h.label} subtitle={`${KIND_LABEL[h.kind]} · ${new Date(h.at).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}`}
              onPress={() => go(h.kind, h.key)} left={<Ionicons name={KIND_ICON[h.kind]} size={20} color={t.textSoft} />} />
          )))}

        <Card tint={t.surfaceAlt} style={{ marginTop: 28 }}>
          <Row style={{ alignItems: 'flex-start', gap: 12 }}>
            <Ionicons name="sync-outline" size={22} color={t.textSoft} />
            <View style={{ flex: 1 }}>
              <T v="heading">Sync across devices</T>
              <T v="small" soft style={{ marginTop: 4 }}>You’re using the app as a guest; everything is saved on this device. Accounts and sync (Phase 6) will move these notes and bookmarks to your account without duplicates.</T>
              <Pressable disabled style={{ marginTop: 10 }}><T v="small" faint style={{ fontFamily: FONTS.uiBold }}>Create account — coming in Phase 6</T></Pressable>
            </View>
          </Row>
        </Card>
        <Button kind="ghost" icon="cloud-download-outline" label="Manage downloads" onPress={() => router.push('/downloads')} style={{ marginTop: 12 }} />
      </Screen>
    </View>
  );
}
