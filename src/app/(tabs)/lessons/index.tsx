import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { currentPosition, DAY_NAMES, dayDate, DIVISIONS, getDivision } from '../../../content/lessons';
import { useStore } from '../../../lib/store';
import { Card, Chip, Empty, Header, IconButton, ListItem, Row, Screen, SectionLabel, T, useTheme } from '../../../ui/kit';
import { coverColor, FONTS, ON_COVER, ON_COVER_SOFT, RADIUS } from '../../../ui/theme';

export default function Lessons() {
  const t = useTheme();
  const { state, update } = useStore();
  const division = getDivision(state.lessons.division) ?? DIVISIONS[0];
  const q = division.quarter;
  const setDivision = (id: string) => update((s) => ({ ...s, lessons: { ...s.lessons, division: id } }));
  const pos = q ? currentPosition(q) : undefined;
  const fmt = (d: Date) => d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Header back={false} title="Sabbath School" right={<IconButton name="search" label="Search" onPress={() => router.push('/search')} />} />
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingVertical: 12, gap: 8 }}>
          {DIVISIONS.map((d) => <Chip key={d.id} label={d.name} active={d.id === division.id} onPress={() => setDivision(d.id)} />)}
        </ScrollView>
      </View>
      <Screen contentStyle={{ paddingTop: 4 }}>
        {!q ? (
          <Empty icon="school-outline" title={`${division.name} lessons coming soon`}
            body={`The ${division.name} division (ages ${division.ages}) is part of the app’s structure. Lessons will appear here once an authorised source is connected. Sample content exists for Adult and Primary.`}
            action="View Adult lessons" onAction={() => setDivision('adult')} />
        ) : (
          <>
            <View style={{ backgroundColor: coverColor(q.cover), borderRadius: RADIUS.lg, padding: 20, minHeight: 150, justifyContent: 'flex-end' }}>
              <Text style={{ fontFamily: FONTS.uiBold, fontSize: 11, letterSpacing: 1, color: ON_COVER_SOFT, textTransform: 'uppercase' }}>
                {q.year} · Quarter {q.q} · {division.name}
              </Text>
              <Text style={{ fontFamily: FONTS.display, fontSize: 30, lineHeight: 36, color: ON_COVER, marginTop: 6 }}>{q.title}</Text>
              <Text style={{ fontFamily: FONTS.ui, fontSize: 13, color: ON_COVER_SOFT, marginTop: 4 }}>{q.subtitle} — placeholder content</Text>
            </View>

            {pos && (
              <Card style={{ marginTop: 14 }} onPress={() => router.push({ pathname: '/lessons/day', params: { division: division.id, week: pos.week, day: pos.day } })} accessibilityLabel="Open today's lesson">
                <Row style={{ justifyContent: 'space-between' }}>
                  <View style={{ flex: 1 }}>
                    <T v="label" color={t.accent}>Today · {DAY_NAMES[pos.day]}</T>
                    <T v="title" style={{ marginTop: 4 }}>{q.weeks[pos.week - 1].days?.[pos.day]?.title}</T>
                    <T v="small" soft style={{ marginTop: 2 }}>Lesson {pos.week}: {q.weeks[pos.week - 1].title}</T>
                  </View>
                  <Ionicons name="arrow-forward-circle" size={36} color={t.accent} />
                </Row>
              </Card>
            )}

            {state.lessons.last && state.lessons.last.division === division.id && (state.lessons.last.week !== pos?.week || state.lessons.last.day !== pos?.day) && (
              <Card style={{ marginTop: 10 }} tint={t.surfaceAlt} onPress={() => router.push({ pathname: '/lessons/day', params: { ...state.lessons.last! } })}>
                <Row><Ionicons name="bookmark-outline" size={18} color={t.textSoft} />
                  <T v="small" soft style={{ flex: 1 }}>Continue where you left off · Lesson {state.lessons.last.week}, {DAY_NAMES[state.lessons.last.day]}</T>
                </Row>
              </Card>
            )}

            <SectionLabel>{`This quarter · ${q.weeks.length} lessons`}</SectionLabel>
            {q.weeks.map((w) => {
              const start = dayDate(q, w.number, 0);
              const end = dayDate(q, w.number, 6);
              const done = w.days ? w.days.filter((_, d) => state.lessons.completed.includes(`${q.id}/${w.number}/${d}`)).length : 0;
              return (
                <ListItem key={w.number}
                  title={w.title}
                  subtitle={`${fmt(start)} – ${fmt(end)}${w.days ? ` · ${done}/7 read` : ' · sample not written'}`}
                  onPress={w.days ? () => router.push({ pathname: '/lessons/day', params: { division: division.id, week: w.number, day: 0 } }) : undefined}
                  left={<View style={{ width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: w.number === pos?.week ? t.accent : t.surfaceAlt }}>
                    <Text style={{ fontFamily: FONTS.uiBold, color: w.number === pos?.week ? t.onAccent : t.textSoft }}>{w.number}</Text></View>}
                  right={!w.days ? <Ionicons name="lock-closed-outline" size={16} color={t.textFaint} /> : done === 7 ? <Ionicons name="checkmark-circle" size={20} color={t.accent} /> : undefined}
                />
              );
            })}
          </>
        )}
      </Screen>
    </View>
  );
}
