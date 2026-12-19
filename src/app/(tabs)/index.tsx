import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BOOKS, formatRef, parseRef } from '../../content/books';
import { DAY_NAMES, groupName, todayIn, useCurrentQuarterlies, useQuarter } from '../../lib/sabbathSchool';
import { useOnline } from '../../lib/content';
import { openTarget, targetFor } from '../../lib/navigate';
import { Kind, useStore } from '../../lib/store';
import { getVerses, useBible } from '../../ui/bible';
import { Card, IconButton, IconName, OfflinePill, Row, Screen, SectionLabel, T, useTheme } from '../../ui/kit';
import { ThemeToggle } from '../../ui/ThemeToggle';
import { ReadingPlanSection, StreakPill, WeekRings } from '../../ui/ReadingPlanCards';
import { ReadingSettings } from '../../ui/ReadingSettings';
import { InstallCard } from '../../ui/InstallCard';
import { FONTS, RADIUS } from '../../ui/theme';

const VERSES = ['Hebrews 11:6', 'Psalms 46:1', 'Isaiah 40:31', 'John 14:1', 'Romans 8:28', 'Proverbs 3:5', 'Philippians 4:13', 'Lamentations 3:22', 'Matthew 11:28', 'Psalms 119:105', 'Joshua 1:9', '2 Corinthians 5:17', 'Micah 6:8', 'Revelation 14:12'];
const KIND_ICON: Record<Kind, IconName> = { bible: 'book-outline', lesson: 'school-outline', hymn: 'musical-notes-outline', egw: 'library-outline' };

export default function Home() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const online = useOnline();
  const { state, setBible } = useStore();
  const [aa, setAa] = useState(false);
  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const isSabbath = now.getDay() === 6 || (now.getDay() === 5 && hour >= 18);

  const quarterlies = useCurrentQuarterlies().data ?? [];
  const ssq = quarterlies.find((x) => x.id === state.lessons.division) ?? quarterlies[0];
  const quarter = useQuarter(ssq?.id).data;
  const pos = quarter ? todayIn(quarter.lessons) : undefined;
  const dayKey = (d: number) => `${ssq?.id}/${pos?.lesson.id}/0${d + 1}`;
  const readThisWeek = pos ? [0, 1, 2, 3, 4, 5, 6].filter((d) => state.lessons.completed.includes(dayKey(d))).length : 0;

  const dayOfYear = Math.floor((now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 86400000);
  const votd = parseRef(VERSES[dayOfYear % VERSES.length])!;
  const { data: kjv } = useBible('kjv');
  const votdText = kjv ? getVerses(kjv, votd.book, votd.chapter)[votd.verse! - 1] : '';

  // Hero card: brand violet with white in light mode; deep purple with light text in dark mode.
  const heroBg = t.dark ? t.accentSoft : t.accent;
  const heroFg = t.dark ? t.onAccentSoft : t.onAccent;
  const lastHymn = state.history.find((h) => h.kind === 'hymn');
  const egwPos = Object.entries(state.egwPositions)[0];

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Screen contentStyle={{ paddingTop: insets.top + 12 }}>
        <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <View style={{ flex: 1 }}>
            <Row style={{ gap: 10, marginBottom: 8 }}>
              <StreakPill />
              <T v="label" faint>{now.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</T>
            </Row>
            <T v="display" style={{ marginTop: 6 }}>{isSabbath ? 'Happy Sabbath' : greeting}</T>
          </View>
          <Row style={{ gap: 4 }}>
            {!online && <OfflinePill />}
            <ThemeToggle />
            <IconButton name="text-outline" label="Text size and theme" onPress={() => setAa(true)} />
            <Pressable onPress={() => router.push('/study')} accessibilityRole="button" accessibilityLabel="My Study"
              style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="person" size={18} color={t.onAccent} />
            </Pressable>
          </Row>
        </Row>

        <WeekRings />

        <Pressable onPress={() => router.push('/search')} accessibilityRole="search" accessibilityLabel="Search everything"
          style={({ pressed }) => ({ marginTop: 18, flexDirection: 'row', alignItems: 'center', gap: 10, height: 48, borderRadius: RADIUS.pill, paddingHorizontal: 16, backgroundColor: pressed ? t.surfaceAlt : t.surface, borderWidth: 1, borderColor: t.border })}>
          <Ionicons name="search" size={18} color={t.textFaint} />
          <T v="body" faint>Search Bible, lessons, hymns, EGW…</T>
        </Pressable>

        {/* Today's lesson (official quarter, live) */}
        <Card style={{ marginTop: 18, padding: 0, overflow: 'hidden' }} accessibilityLabel="Open today's Sabbath School lesson"
          onPress={() => (ssq && pos ? router.push({ pathname: '/lessons/day', params: { q: ssq.id, l: pos.lesson.id, d: `0${pos.dayIndex + 1}` } }) : router.navigate('/lessons'))}>
          {/* App purple on Home (brand); the quarter's own colour lives in the Lessons tab. */}
          <View style={{ backgroundColor: heroBg, padding: 18, flexDirection: 'row', gap: 14, alignItems: 'center' }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: FONTS.uiBold, fontSize: 11, letterSpacing: 1, color: heroFg, opacity: 0.78, textTransform: 'uppercase' }}>
                Sabbath School{ssq ? ` · ${groupName(ssq)}` : ''}{pos ? ` · ${DAY_NAMES[pos.dayIndex]}` : ''}
              </Text>
              <Text style={{ fontFamily: FONTS.display, fontSize: 24, lineHeight: 30, color: heroFg, marginTop: 6 }}>{pos ? pos.lesson.title : ssq?.title ?? 'This week\u2019s lesson'}</Text>
              <Text style={{ fontFamily: FONTS.ui, fontSize: 13, color: heroFg, opacity: 0.78, marginTop: 2 }}>{pos && ssq ? `Lesson ${Number(pos.lesson.id)} · ${ssq.title}` : online ? 'Loading the current quarter…' : 'Connect once to load the lessons'}</Text>
            </View>
            {ssq?.cover ? (
              // Bold, tilted cover, like a booklet laid on the card.
              <View style={{ transform: [{ rotate: '-8deg' }], marginRight: 4, borderRadius: 10,
                shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 8 }}>
                <Image source={{ uri: ssq.cover }} accessibilityIgnoresInvertColors accessible={false}
                  style={{ width: 76, height: 110, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.12)', borderWidth: 2.5, borderColor: '#FFFFFF' }} />
              </View>
            ) : null}
          </View>
          <Row style={{ padding: 14, justifyContent: 'space-between' }}>
            <Row style={{ gap: 4 }}>
              {Array.from({ length: 7 }, (_, d) => (
                <View key={d} style={{ width: 22, height: 6, borderRadius: 3, backgroundColor: state.lessons.completed.includes(dayKey(d)) ? t.accent : d === pos?.dayIndex ? t.accentSoft : t.surfaceAlt }} />
              ))}
            </Row>
            <T v="small" soft>{readThisWeek}/7 read this week</T>
          </Row>
        </Card>

        <ReadingPlanSection />

        <InstallCard />

        {/* Shortcuts */}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 12 }}>
          <Shortcut icon="book" title="Bible" sub={`${BOOKS[state.bible.book].name} ${state.bible.chapter} · ${state.settings.translation.toUpperCase()}`} onPress={() => router.navigate('/bible')} />
          <Shortcut icon="musical-notes" title="Hymnal" sub={lastHymn ? `Last opened · ${lastHymn.key}` : 'Find by number'} onPress={() => router.navigate('/hymnal')} />
          <Shortcut icon="library" title="Library" sub={egwPos ? `Continue · ch. ${egwPos[1]}` : 'Ellen G. White'} onPress={() => router.navigate('/library')} />
          <Shortcut icon="bookmarks" title="My Study" sub={state.notes.length + state.bookmarks.length ? `${state.notes.length} notes · ${state.bookmarks.length} saved` : 'Notes & bookmarks'} onPress={() => router.push('/study')} />
        </View>

        {/* Verse of the day */}
        <SectionLabel>Verse of the day</SectionLabel>
        <Card onPress={() => { setBible({ book: votd.book, chapter: votd.chapter, verse: votd.verse }); router.navigate('/bible'); }} accessibilityLabel={`Verse of the day, ${formatRef(votd)}`}>
          <T v="reading" style={{ fontFamily: FONTS.readingItalic }}>“{votdText || '…'}”</T>
          <T v="small" style={{ marginTop: 10, fontFamily: FONTS.uiBold }} color={t.accent}>{formatRef(votd)} · KJV</T>
        </Card>

        {/* Recently opened */}
        {state.history.length > 0 && (
          <>
            <SectionLabel>Recently opened</SectionLabel>
            <Card style={{ paddingVertical: 4 }}>
              {state.history.slice(0, 5).map((h) => (
                <Pressable key={`${h.kind}:${h.key}`} onPress={() => { const tg = targetFor(h.kind, h.key); if (tg) openTarget(tg, setBible); }} accessibilityRole="button"
                  style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, opacity: pressed ? 0.6 : 1 })}>
                  <Ionicons name={KIND_ICON[h.kind]} size={18} color={t.textSoft} />
                  <T v="body" numberOfLines={1} style={{ flex: 1 }}>{h.label}</T>
                  <Ionicons name="chevron-forward" size={16} color={t.textFaint} />
                </Pressable>
              ))}
            </Card>
          </>
        )}

        <Row style={{ marginTop: 28, justifyContent: 'center', gap: 18 }}>
          <Pressable onPress={() => router.push('/downloads')} accessibilityRole="button"><Row style={{ gap: 6 }}><Ionicons name="cloud-download-outline" size={16} color={t.textSoft} /><T v="small" soft>Downloads</T></Row></Pressable>
          <Pressable onPress={() => router.push('/about')} accessibilityRole="button"><Row style={{ gap: 6 }}><Ionicons name="information-circle-outline" size={16} color={t.textSoft} /><T v="small" soft>Settings and about</T></Row></Pressable>
        </Row>
      </Screen>
      <ReadingSettings visible={aa} onClose={() => setAa(false)} />
    </View>
  );
}

function Shortcut({ icon, title, sub, onPress }: { icon: IconName; title: string; sub: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <Card onPress={onPress} style={{ flexBasis: '47%', flexGrow: 1, height: 116, justifyContent: 'space-between' }} accessibilityLabel={title}>
      <Ionicons name={icon} size={22} color={t.accent} />
      <View>
        <T v="heading">{title}</T>
        <T v="small" soft numberOfLines={1}>{sub}</T>
      </View>
    </Card>
  );
}
