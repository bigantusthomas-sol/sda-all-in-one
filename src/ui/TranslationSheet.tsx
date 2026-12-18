import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, Text } from 'react-native';
import { TRANSLATIONS } from '../lib/content';
import { ListItem, Sheet, T, useTheme } from './kit';
import { FONTS, RADIUS } from './theme';

export function TranslationSheet({ visible, onClose, value, onChange, title = 'Translation' }: {
  visible: boolean; onClose: () => void; value: string; onChange: (id: string) => void; title?: string;
}) {
  const t = useTheme();
  return (
    <Sheet visible={visible} onClose={onClose} title={title}>
      {TRANSLATIONS.map((tr) => (
        <ListItem key={tr.id} title={tr.name} subtitle={tr.abbr}
          onPress={() => { onChange(tr.id); onClose(); }}
          right={value === tr.id ? <Ionicons name="checkmark-circle" size={22} color={t.accent} /> : <></>} />
      ))}
      <T v="small" faint style={{ marginTop: 10 }}>
        NKJV, NIV, ESV and NLT will be added once licences are secured. Only public-domain translations are included for now.
      </T>
    </Sheet>
  );
}

export function TranslationPill({ id, onPress }: { id: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`Translation ${id.toUpperCase()}, change`}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 4, height: 32, paddingHorizontal: 12, borderRadius: RADIUS.pill, backgroundColor: pressed ? t.accentSoft : t.surfaceAlt })}>
      <Text style={{ fontFamily: FONTS.uiBold, fontSize: 13, color: t.text }}>{id.toUpperCase()}</Text>
      <Ionicons name="chevron-down" size={13} color={t.textSoft} />
    </Pressable>
  );
}
