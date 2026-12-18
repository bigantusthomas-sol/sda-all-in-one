// Home screen pieces for the Bible reading plan: streak pill, week rings, progress card, checklist.
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { BOOKS } from '../content/books';
import { addDays, Chapter, chapterKey, chapterLabel, dayProgress, fromYmd, OT_BOOKS, sectionOf, TOTAL, useReadingPlan, ymd } from '../lib/readingPlan';
import { useStore } from '../lib/store';
import { GuideSays, Lamp, Ring } from './Guide';
import { Button, Card, Row, T, useTheme } from './kit';
import { FONTS, RADIUS } from './theme';

const SECTION_DOT: Record<string, string> = {
  Law: '#E0A100', History: '#2F80ED', Poetry: '#9B51E0', 'Major Prophets': '#EB5757', 'Minor Prophets': '#F2994A',
  Gospels: '#1E9A52', Letters: '#00A3A3', Prophecy: '#C2185B',
};

export function StreakPill() {
  const t = useTheme();
  const { status } = useReadingPlan();
  return (
    <Pressable onPress={() => router.push(status.plan ? '/streak' : '/plan')} accessibilityRole="button" accessibilityLabel={`${status.streak} day reading streak`}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 4, paddingLeft: 4, paddingRight: 12, height: 34, borderRadius: RADIUS.pill,
        backgroundColor: t.c.surfaceContainerLowest, borderWidth: t.dark ? 1 : 0, borderColor: t.border, transform: [{ scale: pressed ? 0.96 : 1 }] })}>
      <Lamp size={28} lit={status.streak > 0} />
      <Text style={{ fontFamily: FONTS.uiHeavy, fontSize: 16, color: t.text }}>{status.streak}</Text>
    </Pressable>
  );
}

/** Sunday to Sabbath, one ring per day filled by that day's reading. */
export function WeekRings() {
  const t = useTheme();
  const { state } = useStore();
  const today = ymd();
  const sunday = addDays(today, -fromYmd(today).getDay());
  const LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 18 }}>
      {LETTERS.map((l, i) => {
        const date = addDays(sunday, i);
        const isToday = date === today;
        const future = date > today;
        const p = dayProgress(state, date);
        return (
          <View key={date} style={{ alignItems: 'center', gap: 6, width: 38 }} accessibilityLabel={`${fromYmd(date).toLocaleDateString(undefined, { weekday: 'long' })}${p >= 1 ? ', goal met' : p > 0 ? ', partly read' : ''}`}>
            <View style={{ paddingHorizontal: 6, paddingVertical: 1, borderRadius: 6, backgroundColor: isToday ? t.surfaceAlt : 'transparent' }}>
              <Text style={{ fontFamily: isToday ? FONTS.uiHeavy : FONTS.uiMedium, fontSize: 12, color: isToday ? t.text : t.textFaint }}>{l}</Text>
            </View>
            {future
              ? <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: t.surfaceAlt }} />
              : <Ring value={p} size={28} stroke={3.5} color={p >= 1 ? t.success : isToday ? '#F2994A' : t.danger} track={t.surfaceAlt} />}
            <Text style={{ fontFamily: isToday ? FONTS.uiBold : FONTS.ui, fontSize: 12, color: isToday ? t.text : t.textFaint }}>{fromYmd(date).getDate()}</Text>
          </View>
        );
      })}
    </View>
  );
}

export function ReadingPlanSection() {
  const t = useTheme();
  const { setBible } = useStore();
  const { state, status, toggleRead } = useReadingPlan();
  const [tab, setTab] = useState<'today' | 'catchup'>('today');

  if (!status.plan) {
    return (
      <Card style={{ marginTop: 12 }} onPress={() => router.push('/plan')} accessibilityLabel="Start a Bible reading plan">
        <GuideSays size={46} bubble={t.surfaceAlt}>Shall we read the whole Bible together?</GuideSays>
        <T v="small" soft style={{ marginTop: 12 }}>Pick 5, 10 or 15 chapters a day. Your lamp keeps count.</T>
        <Button style={{ marginTop: 14 }} label="Make my plan" onPress={() => router.push('/plan')} />
      </Card>
    );
  }

  const list = tab === 'today' ? status.todayList : status.catchUp;
  const doneToday = status.todayList.filter((c) => status.read.has(chapterKey(c))).length;
  const finished = status.day >= status.days;
  const TICKS = 44;
  const filled = Math.round((status.pct / 100) * TICKS);

  const open = (c: Chapter) => { setBible({ book: c.book, chapter: c.chapter }); router.navigate('/bible'); };
  const tick = (c: Chapter) => {
    const nowRead = toggleRead(c);
    const today = ymd();
    const count = (state.reading.log[today]?.length ?? 0) + (nowRead ? 1 : -1);
    if (nowRead && count >= (status.plan?.perDay ?? 1) && state.reading.celebrated !== today) setTimeout(() => router.push('/streak'), 350);
  };

  const groups = [
    { label: 'Old Testament', items: list.filter((c) => c.book < OT_BOOKS) },
    { label: 'New Testament', items: list.filter((c) => c.book >= OT_BOOKS) },
  ].filter((g) => g.items.length);

  return (
    <>
      {/* Overall progress */}
      <Card style={{ marginTop: 12 }} accessibilityLabel={`Bible read ${status.pct.toFixed(1)} percent`}>
        <T v="small" soft>Bible read</T>
        <Row style={{ alignItems: 'flex-end', gap: 10, marginTop: 2 }}>
          <Text style={{ fontFamily: FONTS.uiHeavy, fontSize: 44, lineHeight: 50, color: t.text }}>
            {status.pct < 10 ? status.pct.toFixed(1) : Math.round(status.pct)}<Text style={{ fontSize: 22 }}>%</Text>
          </Text>
          {status.readToday > 0 && (
            <View style={{ marginBottom: 10, paddingHorizontal: 8, paddingVertical: 2, borderRadius: RADIUS.pill, backgroundColor: t.successSoft }}>
              <Text style={{ fontFamily: FONTS.uiBold, fontSize: 12, color: t.onSuccessSoft }}>+{status.readToday} today</Text>
            </View>
          )}
        </Row>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', height: 22, marginTop: 8 }} accessibilityElementsHidden>
          {Array.from({ length: TICKS }, (_, i) => (
            <View key={i} style={{ width: 2, height: i === filled ? 22 : 14, borderRadius: 1, backgroundColor: i < filled ? t.accent : i === filled ? t.text : t.surfaceAlt }} />
          ))}
        </View>
        <Row style={{ justifyContent: 'space-between', marginTop: 8 }}>
          <T v="small" soft>{status.read.size.toLocaleString()} of {TOTAL.toLocaleString()} chapters</T>
          <T v="small" soft>{BOOKS.length} books</T>
        </Row>
      </Card>

      {/* Today / Catch up */}
      <Card style={{ marginTop: 12 }}>
        <Row style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <View style={{ flexDirection: 'row', gap: 14, alignItems: 'baseline' }} accessibilityRole="tablist">
            {(['today', 'catchup'] as const).map((k) => (
              <Pressable key={k} onPress={() => setTab(k)} accessibilityRole="tab" accessibilityState={{ selected: tab === k }} hitSlop={8}>
                <Text style={{ fontFamily: FONTS.uiHeavy, fontSize: 20, color: tab === k ? t.text : t.textFaint }}>
                  {k === 'today' ? 'Today' : `Catch up${status.catchUp.length ? ` ${status.catchUp.length}` : ''}`}
                </Text>
              </Pressable>
            ))}
          </View>
          {tab === 'today' && status.todayList.length > 0 && <T v="small" soft>{doneToday} of {status.todayList.length}</T>}
        </Row>

        {list.length === 0 && (
          <T v="body" soft style={{ marginTop: 14 }}>
            {tab === 'catchup' ? 'You’re all caught up. Well done!' : finished ? 'You’ve finished your plan. Praise God!' : 'Nothing set for today.'}
          </T>
        )}

        {groups.map((g) => (
          <View key={g.label} style={{ marginTop: 14 }}>
            <T v="small" soft style={{ marginBottom: 8 }}>{g.label}</T>
            <View style={{ backgroundColor: t.surfaceAlt, borderRadius: RADIUS.md, paddingHorizontal: 12 }}>
              {g.items.slice(0, tab === 'catchup' ? 10 : 99).map((c, i) => {
                const done = status.read.has(chapterKey(c));
                const sec = sectionOf(c.book);
                return (
                  <View key={chapterKey(c)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderTopWidth: i ? 1 : 0, borderColor: t.border }}>
                    <Pressable onPress={() => tick(c)} hitSlop={10} accessibilityRole="checkbox" accessibilityState={{ checked: done }} accessibilityLabel={`${chapterLabel(c)} read`}
                      style={({ pressed }) => ({ width: 26, height: 26, borderRadius: 7, alignItems: 'center', justifyContent: 'center',
                        backgroundColor: done ? t.success : 'transparent', borderWidth: done ? 0 : 2, borderColor: t.textFaint, transform: [{ scale: pressed ? 0.9 : 1 }] })}>
                      {done && <Ionicons name="checkmark" size={18} color="#FFFFFF" />}
                    </Pressable>
                    <Pressable onPress={() => open(c)} accessibilityRole="link" accessibilityLabel={`Open ${chapterLabel(c)}`} style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontFamily: FONTS.uiBold, fontSize: 16, color: done ? t.textFaint : t.text, textDecorationLine: done ? 'line-through' : 'none' }}>{chapterLabel(c)}</Text>
                        <Row style={{ gap: 6, marginTop: 1 }}>
                          <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: SECTION_DOT[sec] }} />
                          <T v="small" soft>{sec}</T>
                        </Row>
                      </View>
                      <Ionicons name="chevron-forward" size={18} color={t.textFaint} />
                    </Pressable>
                  </View>
                );
              })}
            </View>
          </View>
        ))}
        {tab === 'catchup' && status.catchUp.length > 10 && <T v="small" faint style={{ marginTop: 8 }}>Showing the first 10 of {status.catchUp.length}.</T>}
        <Pressable onPress={() => router.push('/plan')} accessibilityRole="button" style={{ marginTop: 14, alignSelf: 'flex-start' }} hitSlop={8}>
          <T v="small" color={t.accent} style={{ fontFamily: FONTS.uiBold }}>Day {Math.min(status.day + 1, status.days)} of {status.days} · Change plan</T>
        </Pressable>
      </Card>
    </>
  );
}
