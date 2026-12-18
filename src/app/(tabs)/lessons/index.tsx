import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Image, ScrollView, Text, View } from 'react-native';
import { DAY_NAMES, groupName, isWithin, ssDate, todayIn, useCurrentQuarterlies, useQuarter } from '../../../lib/sabbathSchool';
import { useStore } from '../../../lib/store';
import { Card, Chip, Empty, Header, IconButton, ListItem, Row, Screen, SectionLabel, T, useTheme } from '../../../ui/kit';
import { FONTS, ON_COVER, ON_COVER_SOFT, RADIUS } from '../../../ui/theme';

const fmt = (s: string) => ssDate(s).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

export default function Lessons() {
  const t = useTheme();
  const { state, update } = useStore();
  const quarterlies = useCurrentQuarterlies();
  const list = quarterlies.data ?? [];
  const selected = list.find((q) => q.id === state.lessons.division) ?? list[0];
  const quarter = useQuarter(selected?.id);
  const setQuarterly = (id: string) => update((s) => ({ ...s, lessons: { ...s.lessons, division: id } }));
  const lessons = quarter.data?.lessons ?? [];
  const now = todayIn(lessons);
  const qd = quarter.data?.quarterly ?? selected;

  const open = (lesson: string, day = '01') => router.push({ pathname: '/lessons/day', params: { q: selected!.id, l: lesson, d: day } });

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Header back={false} title="Sabbath School" right={<IconButton name="search" label="Search" onPress={() => router.push('/search')} />} />
      {list.length > 1 && (
        <View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingVertical: 12, gap: 8 }}>
            {list.map((q) => <Chip key={q.id} label={groupName(q)} active={q.id === selected?.id} onPress={() => setQuarterly(q.id)} />)}
          </ScrollView>
        </View>
      )}
      <Screen contentStyle={{ paddingTop: 4 }}>
        {!qd ? (
          quarterlies.error ? (
            <Empty icon="cloud-offline-outline" title="Connect once to load the lessons"
              body="Lessons come from the official Sabbath School publisher. Open this page once while online and the list is saved on your phone." />
          ) : <View style={{ paddingVertical: 60, alignItems: 'center' }}><ActivityIndicator color={t.accent} /></View>
        ) : (
          <>
            <View style={{ backgroundColor: qd.color_primary || t.accent, borderRadius: RADIUS.lg, padding: 16, flexDirection: 'row', gap: 16, alignItems: 'flex-end' }}>
              {!!qd.cover && <Image source={{ uri: qd.cover }} accessibilityIgnoresInvertColors
                style={{ width: 92, height: 136, borderRadius: RADIUS.sm, backgroundColor: 'rgba(255,255,255,0.12)' }} />}
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: FONTS.uiBold, fontSize: 11, letterSpacing: 1, color: ON_COVER_SOFT, textTransform: 'uppercase' }}>{groupName(qd)}</Text>
                <Text style={{ fontFamily: FONTS.display, fontSize: 26, lineHeight: 31, color: ON_COVER, marginTop: 6 }}>{qd.title}</Text>
                <Text style={{ fontFamily: FONTS.ui, fontSize: 13, color: ON_COVER_SOFT, marginTop: 4 }}>{qd.human_date}</Text>
              </View>
            </View>

            {now && (
              <Card style={{ marginTop: 14 }} onPress={() => open(now.lesson.id, `0${now.dayIndex + 1}`)} accessibilityLabel="Open today's lesson">
                <Row style={{ justifyContent: 'space-between' }}>
                  <View style={{ flex: 1 }}>
                    <T v="label" color={t.accent}>Today · {DAY_NAMES[now.dayIndex]}</T>
                    <T v="title" style={{ marginTop: 4 }}>{now.lesson.title}</T>
                    <T v="small" soft style={{ marginTop: 2 }}>Lesson {Number(now.lesson.id)} · {fmt(now.lesson.start_date)} to {fmt(now.lesson.end_date)}</T>
                  </View>
                  <Ionicons name="arrow-forward-circle" size={36} color={t.accent} />
                </Row>
              </Card>
            )}

            <SectionLabel>{`This quarter · ${lessons.length || 13} lessons`}</SectionLabel>
            {quarter.loading && !lessons.length && <ActivityIndicator color={t.accent} style={{ marginTop: 20 }} />}
            {lessons.map((l) => {
              const current = isWithin(l.start_date, l.end_date);
              const done = [1, 2, 3, 4, 5, 6, 7].filter((d) => state.lessons.completed.includes(`${selected!.id}/${l.id}/0${d}`)).length;
              return (
                <ListItem key={l.id} title={l.title}
                  subtitle={`${fmt(l.start_date)} to ${fmt(l.end_date)}${done ? ` · ${done}/7 read` : ''}`}
                  onPress={() => open(l.id, current && now ? `0${now.dayIndex + 1}` : '01')}
                  left={<View style={{ width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: current ? t.accent : t.surfaceAlt }}>
                    <Text style={{ fontFamily: FONTS.uiBold, color: current ? t.onAccent : t.textSoft }}>{Number(l.id)}</Text></View>}
                  right={done === 7 ? <Ionicons name="checkmark-circle" size={20} color={t.accent} /> : <Ionicons name="chevron-forward" size={18} color={t.textFaint} />}
                />
              );
            })}
            <T v="small" faint style={{ marginTop: 18 }}>
              Lessons from the official Sabbath School Bible Study Guide, provided by Adventech. Text © General Conference of Seventh-day Adventists.
            </T>
          </>
        )}
      </Screen>
    </View>
  );
}
