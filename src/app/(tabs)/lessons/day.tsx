import { useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { DAY_SHORT, isWeekday, progressKey, readerUrl, ssDate, useLessonDays } from '../../../lib/sabbathSchool';
import { useStore } from '../../../lib/store';
import { Button, Empty, Header, IconButton, Row, T, Toast, useTheme, useToast } from '../../../ui/kit';
import { NoteSheet } from '../../../ui/NoteSheet';
import { ImmersiveExit } from '../../../ui/ImmersiveExit';
import { useImmersiveScreen } from '../../../lib/immersive';
import { FONTS, RADIUS } from '../../../ui/theme';

export default function LessonDay() {
  const t = useTheme();
  const p = useLocalSearchParams<{ q: string; l: string; d: string }>();
  const q = p.q ?? '';
  const l = p.l ?? '01';
  const [day, setDay] = useState(p.d ?? '01');
  const [shownFor, setShownFor] = useState(`${q}/${l}/${p.d}`);
  if (shownFor !== `${q}/${l}/${p.d}`) { setShownFor(`${q}/${l}/${p.d}`); setDay(p.d ?? '01'); }
  const { data, loading, error } = useLessonDays(q, l);
  const { state, update, toggleLessonComplete, toggleBookmark, isBookmarked, noteFor, pushHistory } = useStore();
  const [noteOpen, setNoteOpen] = useState(false);
  const [toast, showToast] = useToast();
  const [loadedUrl, setLoadedUrl] = useState('');
  const [full, setFull] = useImmersiveScreen();

  const days = data?.days ?? [];
  const week = days.filter(isWeekday);
  const extras = days.filter((d) => !isWeekday(d));
  const current = days.find((d) => d.id === day);
  const lessonNo = Number(l);
  const key = progressKey(q, l, day);
  const url = readerUrl(q, l, day);
  const label = data ? `${data.lesson.title} · ${current?.title ?? ''}` : '';

  useEffect(() => {
    if (!current || !data) return;
    update((s) => ({ ...s, lessons: { ...s.lessons, division: q } }));
    pushHistory({ kind: 'lesson', key, label });
  }, [key, !!current]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!data) {
    return (
      <View style={{ flex: 1, backgroundColor: t.bg }}>
        <Header title={`Lesson ${lessonNo || ''}`} />
        {loading ? <ActivityIndicator color={t.accent} style={{ marginTop: 60 }} />
          : <Empty icon="cloud-offline-outline" title="This lesson needs a connection" body={error ? 'Connect to the internet once to load it.' : 'Lesson not found.'} />}
      </View>
    );
  }

  const done = state.lessons.completed.includes(key);
  const marked = isBookmarked('lesson', key);
  const wi = week.findIndex((d) => d.id === day);
  const go = (i: number) => { if (week[i]) setDay(week[i].id); };

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      {!full && <>
      <Header title={`Lesson ${lessonNo}`} subtitle={data.lesson.title}
        right={<Row style={{ gap: 0 }}>
          <IconButton name="expand-outline" label="Full screen" onPress={() => setFull(true)} />
          <IconButton name={noteFor('lesson', key) ? 'create' : 'create-outline'} label="My notes" onPress={() => setNoteOpen(true)} />
          <IconButton name={marked ? 'bookmark' : 'bookmark-outline'} label="Bookmark lesson" active={marked}
            onPress={() => showToast(toggleBookmark({ kind: 'lesson', key, label }) ? 'Lesson bookmarked' : 'Bookmark removed')} />
        </Row>} />

      {/* Day strip: Sabbath to Friday */}
      <View style={{ flexDirection: 'row', paddingHorizontal: 12, paddingTop: 8, gap: 4 }}>
        {week.map((d, i) => {
          const on = d.id === day;
          const read = state.lessons.completed.includes(progressKey(q, l, d.id));
          return (
            <Pressable key={d.id} onPress={() => setDay(d.id)} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={`${DAY_SHORT[i]} ${ssDate(d.date).getDate()}: ${d.title}${read ? ', read' : ''}`}
              style={{ flex: 1, alignItems: 'center', paddingVertical: 6, borderRadius: RADIUS.md, backgroundColor: on ? t.accent : 'transparent' }}>
              <Text style={{ fontFamily: FONTS.uiMedium, fontSize: 11, color: on ? t.onAccent : t.textFaint }}>{DAY_SHORT[i]}</Text>
              <Text style={{ fontFamily: FONTS.uiBold, fontSize: 16, color: on ? t.onAccent : t.text, marginTop: 2 }}>{ssDate(d.date).getDate()}</Text>
              <View style={{ width: 5, height: 5, borderRadius: 3, marginTop: 3, backgroundColor: read ? (on ? t.onAccent : t.accent) : 'transparent' }} />
            </Pressable>
          );
        })}
      </View>
      {extras.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={{ paddingHorizontal: 12, paddingVertical: 8, gap: 6 }}>
          {extras.map((d) => {
            const on = d.id === day;
            return (
              <Pressable key={d.id} onPress={() => setDay(d.id)} accessibilityRole="tab" accessibilityState={{ selected: on }}
                style={{ paddingHorizontal: 12, height: 30, justifyContent: 'center', borderRadius: RADIUS.pill, backgroundColor: on ? t.accent : t.surfaceAlt }}>
                <Text style={{ fontFamily: FONTS.uiMedium, fontSize: 12, color: on ? t.onAccent : t.textSoft }}>{d.title}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      )}
      <View style={{ height: 1, backgroundColor: t.border }} />
      </>}

      {/* Official lesson text, shown from the publisher's own reader */}
      <View style={{ flex: 1, backgroundColor: t.bg }}>
        {Platform.OS === 'web' ? (
          <>
            {React.createElement('iframe', {
              key: url, src: url, title: current?.title ?? 'Lesson', onLoad: () => setLoadedUrl(url),
              style: { border: 0, width: '100%', height: '100%', display: 'block', background: '#FFFFFF' },
            })}
            {loadedUrl !== url && (
              <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', backgroundColor: t.bg }}>
                <ActivityIndicator color={t.accent} />
                <T v="small" faint style={{ marginTop: 10 }}>Opening {current?.title ?? 'lesson'}…</T>
              </View>
            )}
          </>
        ) : (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
            <T v="title" style={{ textAlign: 'center' }}>{current?.title}</T>
            <Button style={{ marginTop: 16 }} icon="open-outline" label="Read this lesson" onPress={() => Linking.openURL(url)} />
          </View>
        )}
      </View>

      {/* Previous / mark as read / next */}
      {!full && <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: t.bg, borderTopWidth: 1, borderColor: t.border }}>
        <IconButton name="chevron-back" label="Previous day" onPress={() => go(wi - 1)} style={{ backgroundColor: t.surfaceAlt, opacity: wi > 0 ? 1 : 0.4 }} />
        {wi >= 0 ? (
          <Button style={{ flex: 1 }} kind={done ? 'secondary' : 'primary'} icon={done ? 'checkmark-circle' : 'checkmark'} label={done ? 'Read' : 'Mark as read'}
            onPress={() => { toggleLessonComplete(key); if (!done && wi < week.length - 1) setTimeout(() => go(wi + 1), 350); }} />
        ) : (
          <Button style={{ flex: 1 }} kind="secondary" icon="calendar-outline" label="Back to the week" onPress={() => setDay(week[0]?.id ?? '01')} />
        )}
        <IconButton name="chevron-forward" label="Next day" onPress={() => go(wi + 1)} style={{ backgroundColor: t.surfaceAlt, opacity: wi >= 0 && wi < week.length - 1 ? 1 : 0.4 }} />
      </View>}
      {full && <ImmersiveExit onPress={() => setFull(false)} />}

      <NoteSheet visible={noteOpen} onClose={() => setNoteOpen(false)} kind="lesson" noteKey={key} label={label} onSaved={showToast} />
      <Toast message={toast} />
    </View>
  );
}
