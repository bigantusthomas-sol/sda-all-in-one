import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Animated, Easing, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from './kit';

/** Small floating button that brings the bars back. Fades and scales in from 0.9, never from 0. */
export function ImmersiveExit({ onPress }: { onPress: () => void }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [a] = useState(() => new Animated.Value(0));
  useEffect(() => { Animated.timing(a, { toValue: 1, duration: 200, easing: Easing.bezier(0.23, 1, 0.32, 1), useNativeDriver: true }).start(); }, [a]);
  return (
    <Animated.View style={{ position: 'absolute', top: insets.top + 10, right: 12, opacity: a, transform: [{ scale: a.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }] }}>
      <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel="Show menus again" hitSlop={8}
        style={({ pressed }) => ({ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center',
          backgroundColor: t.dark ? 'rgba(31,0,15,0.72)' : 'rgba(255,250,250,0.85)', borderWidth: 1, borderColor: t.border,
          transform: [{ scale: pressed ? 0.94 : 1 }] })}>
        <Ionicons name="contract-outline" size={20} color={t.text} />
      </Pressable>
    </Animated.View>
  );
}
