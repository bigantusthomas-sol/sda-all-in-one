import React, { useState } from 'react';
import { Alert, Platform, View } from 'react-native';
import { HYMNAL_META } from '../content/hymns';
import { RESOURCES } from '../lib/content';
import { useInstall } from '../lib/install';
import { useStore } from '../lib/store';
import { InstallHelp } from '../ui/InstallCard';
import { ThemePicker } from '../ui/ThemeToggle';
import { Button, Card, Header, ListItem, Screen, SectionLabel, T, useTheme } from '../ui/kit';
import { FONTS } from '../ui/theme';

const RESET_MSG = 'This deletes your notes, bookmarks, highlights, favourites and settings on this device. It can’t be undone.';
function confirmReset(reset: () => void) {
  if (Platform.OS === 'web') { if (window.confirm(RESET_MSG)) reset(); return; }
  Alert.alert('Reset everything?', RESET_MSG, [{ text: 'Cancel', style: 'cancel' }, { text: 'Reset', style: 'destructive', onPress: reset }]);
}

/** Content sources and rights status for everything in the app (PRD §14.5). */
export default function About() {
  const t = useTheme();
  const { reset } = useStore();
  const ins = useInstall();
  const [help, setHelp] = useState(false);
  const rows = [
    ...RESOURCES.map((r) => ({ title: r.title, type: r.kind === 'bible' ? 'Bible translation' : 'EGW book', rights: 'Public domain', source: r.kind === 'bible' ? 'Open-source JSON on GitHub' : 'Project Gutenberg first edition' })),
    { title: HYMNAL_META.title, type: 'Hymnal', rights: 'Numbers and titles; public-domain words only', source: HYMNAL_META.edition },
    { title: 'Sabbath School Bible Study Guide', type: 'Lessons', rights: '© General Conference, shown from the publisher', source: 'Adventech (official Sabbath School app), live' },
  ];
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Header title="About" />
      <Screen>
        <T v="title" style={{ fontFamily: FONTS.uiHeavy }}>SDA All-in-One</T>
        <T v="body" soft style={{ marginTop: 6 }}>One connected place for Sabbath School, the Bible, the Hymnal and Ellen G. White’s writings. You’re using it as a guest: your notes, highlights and downloads stay on this device.</T>
        {Platform.OS === 'web' && (
          <>
            <SectionLabel>On your phone</SectionLabel>
            <Card style={{ paddingVertical: 4 }}>
              {ins.installed
                ? <ListItem title="Installed" subtitle="You’re using the home-screen app." />
                : <ListItem title="Add to home screen" subtitle="Works on iPhone, iPad and Android. Opens full screen, works offline."
                    onPress={() => { if (ins.canPrompt) ins.prompt(); else setHelp(true); }} />}
            </Card>
          </>
        )}
        <SectionLabel>Appearance</SectionLabel>
        <ThemePicker />
        <T v="small" faint style={{ marginTop: 8 }}>Auto follows your phone’s light or dark setting.</T>
        <SectionLabel>Content & rights</SectionLabel>
        {rows.map((r) => (
          <Card key={r.title} style={{ marginBottom: 8 }}>
            <T v="heading">{r.title}</T>
            <T v="small" soft>{r.type} · {r.rights}</T>
            <T v="small" faint>{r.source}</T>
          </Card>
        ))}
        <T v="small" faint style={{ marginTop: 8 }}>Not included until permission is secured: NKJV, NIV, ESV, NLT; official SDA Hymnal numbering, scores and recordings; official Sabbath School quarterlies; other EGW editions.</T>
        <SectionLabel>Your data</SectionLabel>
        <Button kind="secondary" icon="refresh" label="Reset notes, bookmarks & settings" onPress={() => confirmReset(reset)} />
      </Screen>
      <InstallHelp visible={help} onClose={() => setHelp(false)} />
    </View>
  );
}
