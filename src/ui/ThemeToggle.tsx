import React from 'react';
import { useColorScheme } from 'react-native';
import { useStore } from '../lib/store';
import { IconButton, Segmented } from './kit';
import { resolveScheme, THEME_OPTIONS, ThemeName } from './theme';

/** One tap between light and dark. Shows a moon in light mode and a sun in dark mode. */
export function ThemeToggle({ onChanged }: { onChanged?: (msg: string) => void }) {
  const { state, setSettings } = useStore();
  const system = useColorScheme();
  const dark = resolveScheme(state.settings.theme, system) === 'dark';
  return (
    <IconButton name={dark ? 'sunny-outline' : 'moon-outline'} label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      onPress={() => { setSettings({ theme: dark ? 'light' : 'dark' }); onChanged?.(dark ? 'Light mode' : 'Dark mode'); }} />
  );
}

/** Auto / Light / Sepia / Dark, for settings pages. */
export function ThemePicker() {
  const { state, setSettings } = useStore();
  const value = (state.settings.theme === ('dusk' as string) ? 'dark' : state.settings.theme) as ThemeName;
  return <Segmented options={THEME_OPTIONS.map((o) => ({ key: o.key, label: o.label }))} value={value} onChange={(k) => setSettings({ theme: k })} />;
}
