import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { useInstall } from '../lib/install';
import { Button, Card, IconButton, IconName, Row, Sheet, T, useTheme } from './kit';
import { FONTS, RADIUS } from './theme';

/** Home-screen install card. Android/desktop: one-tap install. iPhone: shows the Share menu steps. */
export function InstallCard() {
  const t = useTheme();
  const ins = useInstall();
  const [help, setHelp] = useState(false);
  if (!ins.available || ins.dismissed) return null;

  const onInstall = async () => {
    if (ins.canPrompt) await ins.prompt();
    else setHelp(true);
  };

  return (
    <>
      <Card style={{ marginTop: 12, backgroundColor: t.accentSoft }}>
        <Row style={{ alignItems: 'flex-start', gap: 12 }}>
          <View style={{ width: 44, height: 44, borderRadius: RADIUS.sm + 4, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="phone-portrait-outline" size={22} color={t.onAccent} />
          </View>
          <View style={{ flex: 1 }}>
            <T v="heading" color={t.onAccentSoft}>Put the app on your home screen</T>
            <T v="small" color={t.onAccentSoft} style={{ marginTop: 2 }}>Opens full screen and keeps working without internet.</T>
          </View>
          <IconButton name="close" label="Hide install suggestion" size={18} onPress={ins.dismiss} color={t.onAccentSoft} style={{ marginTop: -8, marginRight: -8 }} />
        </Row>
        <Pressable onPress={onInstall} accessibilityRole="button"
          style={({ pressed }) => ({ marginTop: 12, height: 44, borderRadius: RADIUS.pill, backgroundColor: t.accent, opacity: pressed ? 0.85 : 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 })}>
          <Ionicons name={ins.canPrompt ? 'download-outline' : 'help-circle-outline'} size={18} color={t.onAccent} />
          <T v="heading" color={t.onAccent} style={{ fontSize: 15 }}>{ins.canPrompt ? 'Install app' : 'Show me how'}</T>
        </Pressable>
      </Card>
      <InstallHelp visible={help} onClose={() => setHelp(false)} />
    </>
  );
}

/** Step-by-step instructions for browsers without an install prompt (iPhone, some Android browsers). */
export function InstallHelp({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const t = useTheme();
  const ins = useInstall();
  const steps: { icon: IconName; text: string }[] =
    ins.inAppBrowser
      ? [
          { icon: 'ellipsis-horizontal', text: 'Open the menu in this app (⋯ or ⋮).' },
          { icon: 'compass-outline', text: ins.platform === 'ios' ? 'Choose “Open in Safari”.' : 'Choose “Open in Chrome” or “Open in browser”.' },
          { icon: 'refresh', text: 'Then come back to this card and follow the steps there.' },
        ]
      : ins.platform === 'ios'
        ? [
            { icon: 'share-outline', text: 'Tap the Share button. In Safari it’s at the bottom of the screen (top right on iPad).' },
            { icon: 'add-circle-outline', text: 'Scroll down and tap “Add to Home Screen”.' },
            { icon: 'checkmark-circle-outline', text: 'Tap “Add”. Open SDA All-in-One from your home screen from now on.' },
          ]
        : [
            { icon: 'ellipsis-vertical', text: 'Open your browser’s menu (⋮ at the top right in Chrome).' },
            { icon: 'download-outline', text: 'Tap “Install app” or “Add to Home screen”.' },
            { icon: 'checkmark-circle-outline', text: 'Confirm. The app appears with your other apps.' },
          ];
  return (
    <Sheet floating visible={visible} onClose={onClose} title={ins.platform === 'ios' ? 'Add to your iPhone' : 'Install the app'}>
      {steps.map((s, i) => (
        <Row key={i} style={{ gap: 14, alignItems: 'flex-start', marginBottom: 16 }}>
          <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: t.accentSoft, alignItems: 'center', justifyContent: 'center' }}>
            <T v="heading" color={t.onAccentSoft} style={{ fontFamily: FONTS.uiHeavy }}>{i + 1}</T>
          </View>
          <View style={{ flex: 1, paddingTop: 5 }}>
            <T v="body">{s.text}</T>
          </View>
          <Ionicons name={s.icon} size={22} color={t.accent} style={{ marginTop: 4 }} />
        </Row>
      ))}
      <T v="small" soft style={{ marginBottom: 14 }}>Your notes, highlights and downloads stay on this device. Nothing to sign up for.</T>
      <Button label="Got it" onPress={onClose} />
    </Sheet>
  );
}
