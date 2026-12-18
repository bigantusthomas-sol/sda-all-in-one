import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Animated, Easing, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { addDays, fromYmd, useReadingPlan, ymd } from '../lib/readingPlan';
import { Button, useTheme } from '../ui/kit';
import { Lamp } from '../ui/Guide';
import { FONTS, RADIUS } from '../ui/theme';

const DAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function message(n: number, today: Date) {
  if (n <= 1) return 'Day one done! Come back tomorrow to keep the lamp burning.';
  if (n === 6) return 'Six days in a row! Tomorrow makes a full week.';
  if (n % 7 === 0) return `${n / 7 === 1 ? 'A full week' : `${n / 7} weeks`} in a row. Well done!`;
  if (today.getDay() === 5) return `${n} days in a row! Rest well this Sabbath.`;
  return `${n} days in a row! Keep the lamp burning.`;
}

/** Shown once a day when the day's reading goal is met. */
export default function Streak() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { state, status, markCelebrated } = useReadingPlan();
  const today = ymd();
  const n = Math.max(1, status.streak);
  // Week Sunday to Sabbath containing today.
  const sunday = addDays(today, -fromYmd(today).getDay());
  const week = DAYS.map((d, i) => { const date = addDays(sunday, i); return { d, date, done: (state.reading.log[date]?.length ?? 0) > 0, isToday: date === today }; });

  // Lamp pops in, number counts up: one short entrance, nothing loops.
  const [pop] = useState(() => new Animated.Value(0));
  useEffect(() => {
    markCelebrated(today);
    Animated.timing(pop, { toValue: 1, duration: 420, easing: Easing.bezier(0.34, 1.4, 0.64, 1), useNativeDriver: true }).start();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <View style={{ flex: 1, backgroundColor: t.bg, paddingTop: insets.top + 24, paddingHorizontal: 24, paddingBottom: Math.max(insets.bottom, 16) + 8 }}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ backgroundColor: t.c.surfaceContainerLowest, borderRadius: RADIUS.lg, paddingHorizontal: 18, paddingVertical: 14, maxWidth: 300, borderWidth: t.dark ? 1 : 0, borderColor: t.border }}>
          <Text style={{ fontFamily: FONTS.uiBold, fontSize: 17, lineHeight: 23, color: t.text, textAlign: 'center' }}>{message(n, new Date())}</Text>
        </View>
        <View style={{ width: 0, height: 0, borderLeftWidth: 9, borderRightWidth: 9, borderTopWidth: 10, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: t.c.surfaceContainerLowest }} />
        <Animated.View style={{ marginTop: 18, opacity: pop, transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }) }] }}>
          <Lamp size={170} />
        </Animated.View>
        <Text style={{ fontFamily: FONTS.uiHeavy, fontSize: 96, lineHeight: 104, color: t.text, marginTop: 8 }} accessibilityLabel={`${n} day streak`}>{n}</Text>
        <Text style={{ fontFamily: FONTS.uiBold, fontSize: 20, color: t.text }}>day streak</Text>
        <View style={{ flexDirection: 'row', gap: 14, marginTop: 34 }}>
          {week.map((w) => (
            <View key={w.date} style={{ alignItems: 'center', gap: 8 }}>
              <Text style={{ fontFamily: w.isToday ? FONTS.uiBold : FONTS.uiMedium, fontSize: 12, color: w.isToday ? t.text : t.textFaint }}>{w.d}</Text>
              <View style={{ width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center',
                backgroundColor: w.done ? t.success : t.surfaceAlt }}>
                {w.done && <Ionicons name="checkmark" size={15} color="#FFFFFF" />}
              </View>
            </View>
          ))}
        </View>
      </View>
      <Button label="Continue" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
    </View>
  );
}
