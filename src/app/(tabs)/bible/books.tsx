import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { BOOKS } from '../../../content/books';
import { useStore } from '../../../lib/store';
import { Header, Screen, Segmented, T, useTheme } from '../../../ui/kit';
import { FONTS, RADIUS } from '../../../ui/theme';

export default function BookPicker() {
  const t = useTheme();
  const { state, setBible } = useStore();
  const [testament, setTestament] = useState<'ot' | 'nt'>(state.bible.book >= 39 ? 'nt' : 'ot');
  const [open, setOpen] = useState<number | null>(state.bible.book);
  const list = BOOKS.map((b, i) => ({ ...b, i })).filter((b) => (testament === 'ot' ? b.i < 39 : b.i >= 39));

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Header title="Choose a passage" />
      <Screen>
        <Segmented options={[{ key: 'ot', label: 'Old Testament' }, { key: 'nt', label: 'New Testament' }]} value={testament} onChange={setTestament} />
        <View style={{ marginTop: 16 }}>
          {list.map((b) => (
            <View key={b.i}>
              <Pressable onPress={() => setOpen(open === b.i ? null : b.i)} accessibilityRole="button" accessibilityState={{ expanded: open === b.i }}
                style={({ pressed }) => ({ paddingVertical: 13, paddingHorizontal: 6, borderRadius: 10, backgroundColor: pressed ? t.surfaceAlt : 'transparent', flexDirection: 'row', justifyContent: 'space-between' })}>
                <T v="body" style={{ fontFamily: open === b.i ? FONTS.uiBold : FONTS.uiMedium }} color={open === b.i ? t.accent : t.text}>{b.name}</T>
                <T v="small" faint>{b.chapters}</T>
              </Pressable>
              {open === b.i && (
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingVertical: 8 }}>
                  {Array.from({ length: b.chapters }, (_, c) => c + 1).map((c) => {
                    const current = state.bible.book === b.i && state.bible.chapter === c;
                    return (
                      <Pressable key={c} accessibilityRole="button" accessibilityLabel={`${b.name} chapter ${c}`}
                        onPress={() => { setBible({ book: b.i, chapter: c }); router.back(); }}
                        style={({ pressed }) => ({ width: 52, height: 44, borderRadius: RADIUS.sm, alignItems: 'center', justifyContent: 'center', backgroundColor: current ? t.accent : pressed ? t.accentSoft : t.surface, borderWidth: 1, borderColor: current ? t.accent : t.border })}>
                        <Text style={{ fontFamily: FONTS.uiMedium, fontSize: 15, color: current ? t.onAccent : t.text }}>{c}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              )}
            </View>
          ))}
        </View>
      </Screen>
    </View>
  );
}
