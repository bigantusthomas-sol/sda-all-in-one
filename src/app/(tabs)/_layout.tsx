import { useImmersive } from '../../lib/immersive';
import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/tabs';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconName, useTheme } from '../../ui/kit';
import { ELEVATION, FONTS, RADIUS } from '../../ui/theme';

const TABS: { name: string; title: string; icon: IconName; iconActive: IconName }[] = [
  { name: 'index', title: 'Home', icon: 'home-outline', iconActive: 'home' },
  { name: 'lessons', title: 'Lessons', icon: 'school-outline', iconActive: 'school' },
  { name: 'bible', title: 'Bible', icon: 'book-outline', iconActive: 'book' },
  { name: 'hymnal', title: 'Hymnal', icon: 'musical-notes-outline', iconActive: 'musical-notes' },
  { name: 'library', title: 'Library', icon: 'library-outline', iconActive: 'library' },
];

/** Floating pill tab bar: sits on the page colour with space around it, so it reads as one object
 *  rather than a strip glued to the screen edge. Active tab: filled icon on a soft circle. */
function FloatingTabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const immersive = useImmersive();
  if (immersive) return null;
  return (
    <View style={{ backgroundColor: t.bg, paddingHorizontal: 14, paddingTop: 6, paddingBottom: Math.max(insets.bottom, 12) }}>
      <View
        accessibilityRole="tablist"
        style={{
          flexDirection: 'row', height: 66, borderRadius: RADIUS.pill, paddingHorizontal: 6,
          backgroundColor: t.c.surfaceContainerLowest, alignItems: 'center', ...ELEVATION[3],
          borderWidth: t.dark ? 1 : 0, borderColor: t.c.outlineVariant,
        }}>
        {state.routes.map((route, i) => {
          const tab = TABS.find((x) => x.name === route.name);
          if (!tab) return null;
          const focused = state.index === i;
          const onPress = () => {
            const e = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !e.defaultPrevented) navigateToTab(route.key);
          };
          return (
            <Pressable key={route.key} onPress={onPress} accessibilityRole="tab" accessibilityState={{ selected: focused }}
              accessibilityLabel={tab.title} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', height: '100%', gap: 2 }}>
              <View style={{ width: 44, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: focused ? t.accentSoft : 'transparent' }}>
                <Ionicons name={focused ? tab.iconActive : tab.icon} size={22} color={focused ? t.onAccentSoft : t.textSoft} />
              </View>
              <Text style={{ fontFamily: focused ? FONTS.uiHeavy : FONTS.uiMedium, fontSize: 10.5, color: focused ? t.text : t.textSoft }}>{tab.title}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  const t = useTheme();
  return (
    <Tabs tabBar={(p) => <FloatingTabBar {...p} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: t.bg } }}>
      {TABS.map((tab) => (
        <Tabs.Screen key={tab.name} name={tab.name} options={{ title: tab.title, popToTopOnBlur: false }} />
      ))}
    </Tabs>
  );
}
