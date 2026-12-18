import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollViewInstance, Text, View } from 'react-native';
import { parseRef } from '../../../content/books';
import { DAY_SHORT, dayDate, getDivision } from '../../../content/lessons';
import { useStore } from '../../../lib/store';
import { getVerses, useBible } from '../../../ui/bible';
import { Button, Card, Empty, Header, IconButton, Row, Screen, T, Toast, useTheme, useToast } from '../../../ui/kit';
import { NoteSheet } from '../../../ui/NoteSheet';
import { ReadingSettings } from '../../../ui/ReadingSettings';
import { RefText } from '../../../ui/RefText';
import { FONTS, RADIUS } from '../../../ui/theme';

export default function LessonDay() {
  const t = useTheme();
  const p = useLocalSearchParams<{ division: string; week: string; day: string }>();
  const division = getDivision(p.division ?? 'adult');
  const q = division?.quarter;
  const weekNo = Number(p.week ?? 1);
  const [day, setDay] = useState(Number(p.day ?? 0));
  const { state, update, toggleLessonComplete, toggleBookmark, isBookmarked, noteFor, pushHistory } = useStore();
  const [aa, setAa] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [toast, showToast] = useToast();
  const scroll = useRef<ScrollViewInstance>(null);
  const week = q?.weeks[weekNo - 1];
  const lesson = week?.days?.[day];

  useEffect(() => {
    if (!q || !lesson) return;
    scroll.current?.scrollTo({ y: 0, animated: false });
    update((s) => ({ ...s, lessons: { ...s.lessons, last: { division: division!.id, week: weekNo, day } } }));
    pushHistory({ kind: 'lesson', key: `${division!.id}/${weekNo}/${day}`, label: `${week!.title} · ${lesson.title}` });
  }, [day, weekNo]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!q || !week?.days || !lesson) {
    return <View style={{ flex: 1, backgroundColor: t.bg }}><Header title="Lesson" /><Empty icon="school-outline" title="Not in the sample" body="This lesson hasn’t been written for the prototype." /></View>;
  }

  const key = `${q.id}/${weekNo}/${day}`;
  const done = state.lessons.completed.includes(key);
  const date = dayDate(q, weekNo, day);
  const label = `Lesson ${weekNo} · ${lesson.title}`;
  const marked = isBookmarked('lesson', key);

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Header title={`Lesson ${weekNo}`} subtitle={week.title}
        right={<Row style={{ gap: 0 }}>
          <IconButton name={marked ? 'bookmark' : 'bookmark-outline'} label="Bookmark lesson" active={marked}
            onPress={() => showToast(toggleBookmark({ kind: 'lesson', key, label, excerpt: lesson.body[0]?.replace(/\[\[|\]\]/g, '').slice(0, 140) }) ? 'Lesson bookmarked' : 'Bookmark removed')} />
          <IconButton name="text-outline" label="Reading appearance" onPress={() => setAa(true)} />
        </Row>} />

      {/* Day strip: Sabbath → Friday */}
      <View style={{ flexDirection: 'row', paddingHorizontal: 12, paddingVertical: 10, gap: 4, borderBottomWidth: 1, borderColor: t.border }}>
        {DAY_SHORT.map((d, i) => {
          const on = i === day;
          const read = state.lessons.completed.includes(`${q.id}/${weekNo}/${i}`);
          return (
            <Pressable key={d} onPress={() => setDay(i)} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={`${d} ${dayDate(q, weekNo, i).getDate()}${read ? ', read' : ''}`}
              style={{ flex: 1, alignItems: 'center', paddingVertical: 6, borderRadius: RADIUS.md, backgroundColor: on ? t.accent : 'transparent' }}>
              <Text style={{ fontFamily: FONTS.uiMedium, fontSize: 11, color: on ? t.onAccent : t.textFaint }}>{d}</Text>
              <Text style={{ fontFamily: FONTS.uiBold, fontSize: 16, color: on ? t.onAccent : t.text, marginTop: 2 }}>{dayDate(q, weekNo, i).getDate()}</Text>
              <View style={{ width: 5, height: 5, borderRadius: 3, marginTop: 3, backgroundColor: read ? (on ? t.onAccent : t.accent) : 'transparent' }} />
            </Pressable>
          );
        })}
      </View>

      <Screen scrollRef={scroll} contentStyle={{ paddingHorizontal: 24, paddingBottom: 110 }}>
        <T v="label" faint>{date.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</T>
        <T v="readingTitle" style={{ marginTop: 6, marginBottom: 16 }}>{lesson.title}</T>

        {day === 0 && week.memoryText && <MemoryText refText={week.memoryText} />}

        {lesson.read && lesson.read.length > 0 && (
          <View style={{ marginBottom: 18 }}>
            <T v="label" faint style={{ marginBottom: 8 }}>{day === 0 ? 'Read for this week’s study' : 'Read'}</T>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {lesson.read.map((r) => (
                <Pressable key={r} onPress={() => router.push({ pathname: '/lessons/passage', params: { ref: r } })} accessibilityRole="link" accessibilityLabel={`Open ${r}`}
                  style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, height: 34, borderRadius: RADIUS.pill, backgroundColor: pressed ? t.accent : t.accentSoft })}>
                  <Ionicons name="book-outline" size={14} color={t.accent} />
                  <Text style={{ fontFamily: FONTS.uiBold, fontSize: 13, color: t.accent }}>{r}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        <View style={{ gap: 16 }}>
          {lesson.body.map((para, i) => <RefText key={i} text={para} />)}
        </View>

        {lesson.egw && (
          <Card tint={t.surfaceAlt} style={{ marginTop: 22 }} accessibilityLabel={`Open ${lesson.egw.label}`}
            onPress={() => router.push({ pathname: '/lessons/egw', params: { book: lesson.egw!.book, chapter: lesson.egw!.chapter } })}>
            <Row style={{ alignItems: 'flex-start', gap: 12 }}>
              <View style={{ width: 40, height: 40, borderRadius: 10, backgroundColor: t.surface, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="library-outline" size={20} color={t.accent} />
              </View>
              <View style={{ flex: 1 }}>
                <T v="label" color={t.accent}>Ellen G. White · Related reading</T>
                <T v="heading" style={{ marginTop: 4, fontFamily: FONTS.display, fontSize: 17 }}>{lesson.egw.label}</T>
                <T v="small" soft style={{ marginTop: 2 }}>{lesson.egw.note}</T>
              </View>
              <Ionicons name="chevron-forward" size={18} color={t.textFaint} />
            </Row>
          </Card>
        )}

        {lesson.questions && (
          <View style={{ marginTop: 24 }}>
            <T v="label" faint style={{ marginBottom: 10 }}>{day === 6 ? 'Discussion questions' : 'Think about it'}</T>
            {lesson.questions.map((qq, i) => (
              <Row key={i} style={{ alignItems: 'flex-start', gap: 12, marginBottom: 12 }}>
                <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: t.accentSoft, alignItems: 'center', justifyContent: 'center', marginTop: 2 }}>
                  <Text style={{ fontFamily: FONTS.uiBold, fontSize: 12, color: t.accent }}>{i + 1}</Text>
                </View>
                <T v="body" style={{ flex: 1, fontSize: 16 * t.scale, lineHeight: 24 * t.scale }}>{qq}</T>
              </Row>
            ))}
          </View>
        )}

        <Card style={{ marginTop: 18 }} onPress={() => setNoteOpen(true)} accessibilityLabel="My notes for this day">
          <Row>
            <Ionicons name="create-outline" size={20} color={t.accent} />
            <T v="heading" style={{ flex: 1 }}>My notes</T>
          </Row>
          <T v="body" soft={!!noteFor('lesson', key)} faint={!noteFor('lesson', key)} style={{ marginTop: 8, fontFamily: FONTS.reading }} numberOfLines={4}>
            {noteFor('lesson', key)?.text ?? 'Tap to write your answers or thoughts for today.'}
          </T>
        </Card>
      </Screen>

      {/* Bottom bar: previous / mark complete / next */}
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, backgroundColor: t.bg, borderTopWidth: 1, borderColor: t.border }}>
        <IconButton name="chevron-back" label="Previous day" onPress={() => day > 0 && setDay(day - 1)} style={{ backgroundColor: t.surfaceAlt, opacity: day > 0 ? 1 : 0.4 }} />
        <Button style={{ flex: 1 }} kind={done ? 'secondary' : 'primary'} icon={done ? 'checkmark-circle' : 'checkmark'} label={done ? 'Completed' : 'Mark as read'}
          onPress={() => { toggleLessonComplete(key); if (!done && day < 6) setTimeout(() => setDay(day + 1), 350); }} />
        <IconButton name="chevron-forward" label="Next day" onPress={() => day < 6 && setDay(day + 1)} style={{ backgroundColor: t.surfaceAlt, opacity: day < 6 ? 1 : 0.4 }} />
      </View>

      <ReadingSettings visible={aa} onClose={() => setAa(false)} />
      <NoteSheet visible={noteOpen} onClose={() => setNoteOpen(false)} kind="lesson" noteKey={key} label={label} onSaved={showToast} />
      <Toast message={toast} />
    </View>
  );
}

function MemoryText({ refText }: { refText: string }) {
  const t = useTheme();
  const { data } = useBible('kjv');
  const r = parseRef(refText);
  const text = r && r.verse ? getVerses(data, r.book, r.chapter).slice(r.verse - 1, r.verseEnd ?? r.verse).join(' ') : '';
  return (
    <Pressable onPress={() => router.push({ pathname: '/lessons/passage', params: { ref: refText } })} accessibilityRole="link"
      style={{ backgroundColor: t.accentSoft, borderRadius: RADIUS.md, padding: 18, marginBottom: 20 }}>
      <T v="label" color={t.accent}>Memory text</T>
      <T v="reading" style={{ marginTop: 8, fontFamily: FONTS.readingItalic }}>“{text || '…'}”</T>
      <T v="small" style={{ marginTop: 8, fontFamily: FONTS.uiBold }} color={t.accent}>{refText} (KJV)</T>
    </Pressable>
  );
}
