import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Platform, TextInput, TextInputProps, View, ViewStyle } from 'react-native';
import { IconButton, useTheme } from './kit';
import { FONTS, RADIUS } from './theme';

/**
 * Rounded search field. No inner focus box: when focused, the pill itself lights up with a
 * soft neon-purple glow, and the blinking cursor is purple, so it is clear the field is active.
 */
export function SearchField({ value, onChangeText, placeholder, label, height = 46, autoFocus, style, ...rest }:
  { value: string; onChangeText: (s: string) => void; placeholder: string; label: string; height?: number; style?: ViewStyle } & Omit<TextInputProps, 'style'>) {
  const t = useTheme();
  const [focused, setFocused] = useState(!!autoFocus);
  const glow = t.dark ? '#C9A2FF' : '#8B3DFF';
  return (
    <View style={[{
      flexDirection: 'row', alignItems: 'center', gap: 8, height, paddingHorizontal: 14,
      backgroundColor: t.surface, borderRadius: RADIUS.pill, borderWidth: 1.5,
      borderColor: focused ? glow : t.border,
      // Glow comes in fast and leaves a touch slower (ease-out), so it reads as a response to the tap.
      ...(Platform.OS === 'web'
        ? { boxShadow: focused ? `0 0 0 3px ${glow}33, 0 0 18px ${glow}88` : '0 0 0 0 transparent', transitionProperty: 'box-shadow, border-color', transitionDuration: focused ? '150ms' : '220ms', transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)' }
        : { shadowColor: glow, shadowOpacity: focused ? 0.6 : 0, shadowRadius: 10, shadowOffset: { width: 0, height: 0 } }),
    } as ViewStyle, style]}>
      <Ionicons name="search" size={18} color={focused ? glow : t.textFaint} />
      <TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={t.textFaint}
        accessibilityLabel={label} autoFocus={autoFocus}
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
        selectionColor={glow} cursorColor={glow}
        style={[{ flex: 1, fontFamily: FONTS.ui, fontSize: 16, color: t.text, height }, Platform.OS === 'web' ? ({ outlineStyle: 'none', caretColor: glow } as object) : null]}
        {...rest} />
      {!!value && <IconButton name="close-circle" label="Clear search" size={18} color={t.textFaint} onPress={() => onChangeText('')} />}
    </View>
  );
}
