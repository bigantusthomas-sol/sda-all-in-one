import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Platform, Pressable, ScrollView, Share, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { addDays, NT, OT, PACES, planDays, TOTAL, useReadingPlan, ymd, fromYmd } from '../lib/readingPlan';
import { Button, IconButton, T, useTheme } from '../ui/kit';
import { GuideSays, Lamp, StepDashes } from '../ui/Guide';
import { FONTS, RADIUS } from '../ui/theme';

const fmtDate = (s: string) => fromYmd(s).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

/** Set up a read-through-the-Bible plan: welcome, pick a pace, see the plan as a receipt. */
export default function PlanSetup() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { state, startPlan } = useReadingPlan();
  const [step, setStep] = useState(0);
  const [perDay, setPerDay] = useState(state.plan?.perDay ?? 5);
  const pace = PACES.find((p) => p.perDay === perDay)!;
  const start = ymd();
  const days = planDays(perDay);
  const back = () => (step > 0 ? setStep(step - 1) : router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <View style={{ flex: 1, backgroundColor: t.bg, paddingTop: insets.top + 6 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, height: 48 }}>
        <IconButton name="arrow-back" label="Back" onPress={back} />
        <View style={{ flex: 1, alignItems: 'center' }}><StepDashes count={3} current={step} /></View>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 140 }}>
        {step === 0 && (
          <View style={{ alignItems: 'center', paddingTop: 30 }}>
            <Lamp size={132} />
            <T v="display" style={{ textAlign: 'center', marginTop: 24 }}>Read the whole Bible</T>
            <T v="body" soft style={{ textAlign: 'center', marginTop: 10, maxWidth: 320 }}>
              One small portion a day, Old and New Testament together. Tick each chapter as you go and keep your lamp burning.
            </T>
          </View>
        )}

        {step === 1 && (
          <>
            <GuideSays>How much would you like to read each day?</GuideSays>
            <View style={{ gap: 12, marginTop: 24 }} accessibilityRole="radiogroup">
              {PACES.map((p) => {
                const on = p.perDay === perDay;
                return (
                  <Pressable key={p.perDay} onPress={() => setPerDay(p.perDay)} accessibilityRole="radio" accessibilityState={{ checked: on }}
                    style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 18, borderRadius: RADIUS.lg,
                      backgroundColor: t.c.surfaceContainerLowest, borderWidth: 2, borderColor: on ? t.accent : 'transparent', transform: [{ scale: pressed ? 0.98 : 1 }] })}>
                    <View style={{ flex: 1 }}>
                      <T v="heading">{p.perDay} chapters a day</T>
                      <T v="small" soft style={{ marginTop: 4 }}>About {p.ot} Old + {p.nt} New Testament</T>
                      <T v="small" soft>{p.minutes} · {planDays(p.perDay)} days</T>
                    </View>
                    <View style={{ width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? t.accent : 'transparent', borderWidth: on ? 0 : 2, borderColor: t.border }}>
                      {on && <Ionicons name="checkmark" size={16} color={t.onAccent} />}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </>
        )}

        {step === 2 && (
          <>
            <GuideSays>Here’s your plan!</GuideSays>
            <Receipt perDay={perDay} ot={pace.ot} nt={pace.nt} start={start} days={days} translation={state.settings.translation.toUpperCase()} />
          </>
        )}
      </ScrollView>

      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: 20, paddingBottom: Math.max(insets.bottom, 16) + 4, flexDirection: 'row', gap: 12, backgroundColor: t.bg }}>
        {step < 2 ? (
          <Button style={{ flex: 1 }} label={step === 0 ? 'Get started' : 'Continue'} onPress={() => setStep(step + 1)} />
        ) : (
          <>
            <Button kind="secondary" icon="share-outline" label="Share" onPress={() => sharePlan(perDay, start, days)} />
            <Button style={{ flex: 1 }} label="Begin my journey" onPress={() => { startPlan(perDay, start); router.replace('/'); }} />
          </>
        )}
      </View>
    </View>
  );
}

function sharePlan(perDay: number, start: string, days: number) {
  const msg = `My Bible reading plan: ${perDay} chapters a day, ${TOTAL.toLocaleString()} chapters in ${days} days (${fmtDate(start)} to ${fmtDate(addDays(start, days - 1))}). "Thy word is a lamp unto my feet, and a light unto my path." Psalm 119:105`;
  if (Platform.OS === 'web' && typeof navigator !== 'undefined' && !navigator.share) {
    navigator.clipboard?.writeText(msg).catch(() => {});
    return;
  }
  Share.share({ message: msg }).catch(() => {});
}

function ReceiptRow({ k, v, bold }: { k: string; v: string; bold?: boolean }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 6, marginTop: bold ? 0 : 9 }}>
      <Text style={{ fontFamily: bold ? FONTS.uiBold : FONTS.ui, fontSize: bold ? 17 : 13.5, color: bold ? t.text : t.textSoft }}>{k}</Text>
      <View style={{ flex: 1, borderBottomWidth: 1.5, borderStyle: 'dotted', borderColor: t.border, marginBottom: 4 }} />
      <Text style={{ fontFamily: FONTS.uiBold, fontSize: bold ? 17 : 13.5, color: t.text }}>{v}</Text>
    </View>
  );
}

function Receipt({ perDay, ot, nt, start, days, translation }: { perDay: number; ot: number; nt: number; start: string; days: number; translation: string }) {
  const t = useTheme();
  const paper = t.c.surfaceContainerLowest;
  const issued = new Date();
  // Decorative barcode, stable for a given plan.
  const bars = Array.from({ length: 64 }, (_, i) => ((i * 7 + perDay * 13 + (i % 5) * 3) % 4) + 1);
  return (
    <View style={{ marginTop: 22, backgroundColor: paper, borderRadius: RADIUS.md, paddingHorizontal: 22, paddingTop: 22, paddingBottom: 18, borderWidth: t.dark ? 1 : 0, borderColor: t.border }}
      accessibilityLabel={`Reading plan: ${perDay} chapters a day for ${days} days`}>
      <View style={{ alignItems: 'center' }}>
        <Lamp size={34} />
        <Text style={{ fontFamily: FONTS.uiHeavy, fontSize: 18, color: t.text, marginTop: 4 }}>SDA All-in-One</Text>
        <Text style={{ fontFamily: FONTS.uiBold, fontSize: 11, letterSpacing: 1.5, color: t.textSoft, marginTop: 8 }}>READING PLAN</Text>
        <Text style={{ fontFamily: FONTS.ui, fontSize: 11.5, color: t.textFaint, marginTop: 2 }}>
          Issued {issued.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })} · {issued.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
        </Text>
      </View>
      <View style={{ height: 1, borderBottomWidth: 1.5, borderStyle: 'dashed', borderColor: t.border, marginVertical: 14 }} />
      <ReceiptRow k="Plan" v={`${perDay} chapters a day`} />
      <ReceiptRow k="Mix each day" v={`About ${ot} Old + ${nt} New`} />
      <ReceiptRow k="Translation" v={translation} />
      <ReceiptRow k="Day one" v={fmtDate(start)} />
      <ReceiptRow k="Last day" v={fmtDate(addDays(start, days - 1))} />
      <ReceiptRow k="Reading days" v={String(days)} />
      <View style={{ height: 1, borderBottomWidth: 1.5, borderStyle: 'dashed', borderColor: t.border, marginVertical: 14 }} />
      <ReceiptRow k="Total" v={`${TOTAL.toLocaleString()} chapters`} bold />
      <Text style={{ fontFamily: FONTS.ui, fontSize: 12, color: t.textFaint, textAlign: 'right', marginTop: 2 }}>
        66 books · {OT.length} Old, {NT.length} New · Genesis to Revelation
      </Text>
      <View style={{ flexDirection: 'row', height: 46, marginTop: 18, justifyContent: 'center', gap: 1.6 }} accessibilityElementsHidden>
        {bars.map((w, i) => <View key={i} style={{ width: w, backgroundColor: i % 2 ? 'transparent' : t.text }} />)}
      </View>
      <Text style={{ fontFamily: FONTS.uiMedium, fontSize: 10, letterSpacing: 2, color: t.textFaint, textAlign: 'center', marginTop: 4 }}>GEN 1:1 · · · REV 22:21</Text>
      <Text style={{ fontFamily: FONTS.readingItalic, fontSize: 15, lineHeight: 22, color: t.text, textAlign: 'center', marginTop: 16 }}>
        “Thy word is a lamp unto my feet, and a light unto my path.”
      </Text>
      <Text style={{ fontFamily: FONTS.uiBold, fontSize: 10.5, letterSpacing: 1.2, color: t.textFaint, textAlign: 'center', marginTop: 4 }}>PSALM 119:105</Text>
    </View>
  );
}
