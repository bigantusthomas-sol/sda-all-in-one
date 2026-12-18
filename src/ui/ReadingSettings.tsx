import React from 'react';
import { Pressable, View } from 'react-native';
import { useStore } from '../lib/store';
import { IconButton, Row, Sheet, T, useTheme } from './kit';
import { FONTS, PALETTES, THEME_OPTIONS } from './theme';

const THEMES = THEME_OPTIONS;
const SIZES = [0.85, 0.92, 1, 1.1, 1.2, 1.35, 1.5];

/** Compact reading appearance sheet: theme swatches + text size (PRD §6.15, §11). */
export function ReadingSettings({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const t = useTheme();
  const { state, setSettings } = useStore();
  const idx = Math.max(0, SIZES.findIndex((s) => s >= state.settings.fontScale - 0.001));
  return (
    <Sheet floating visible={visible} onClose={onClose} title="Reading appearance">
      <T v="label" faint style={{ marginBottom: 10 }}>Theme</T>
      <Row style={{ gap: 14, marginBottom: 22 }}>
        {THEMES.map((th) => {
          const on = state.settings.theme === th.key || (th.key === 'dark' && state.settings.theme === ('dusk' as string));
          const p = th.key === 'system' ? PALETTES.light : PALETTES[th.key];
          return (
            <Pressable key={th.key} onPress={() => setSettings({ theme: th.key })} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={`${th.label} theme`} style={{ alignItems: 'center', gap: 6 }}>
              <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: p.bg, borderWidth: on ? 3 : 1, borderColor: on ? t.accent : t.border, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                {th.key === 'system' && <View style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: '50%', backgroundColor: PALETTES.dark.bg }} />}
                <T v="body" style={{ fontFamily: FONTS.display, fontSize: 18 }} color={th.key === 'system' ? t.accent : p.text}>Aa</T>
              </View>
              <T v="small" soft={!on}>{th.label}</T>
            </Pressable>
          );
        })}
      </Row>
      <T v="label" faint style={{ marginBottom: 10 }}>Text size</T>
      <Row style={{ gap: 12 }}>
        <IconButton name="remove" label="Smaller text" onPress={() => setSettings({ fontScale: SIZES[Math.max(0, idx - 1)] })} style={{ backgroundColor: t.surfaceAlt }} />
        <View style={{ flex: 1, flexDirection: 'row', gap: 4 }}>
          {SIZES.map((s, i) => <View key={s} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: i <= idx ? t.accent : t.surfaceAlt }} />)}
        </View>
        <IconButton name="add" label="Larger text" onPress={() => setSettings({ fontScale: SIZES[Math.min(SIZES.length - 1, idx + 1)] })} style={{ backgroundColor: t.surfaceAlt }} />
      </Row>
      <View style={{ marginTop: 20, padding: 16, backgroundColor: t.bg, borderRadius: 12 }}>
        <T v="reading">In the beginning was the Word, and the Word was with God.</T>
      </View>
    </Sheet>
  );
}
