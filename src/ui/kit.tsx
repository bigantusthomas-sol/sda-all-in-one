import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import {
  ActivityIndicator, Modal, Pressable, ScrollView, ScrollViewInstance, ScrollViewProps, StyleProp, StyleSheet, Text, TextProps, TextStyle, useColorScheme, View, ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useOnline } from '../lib/content';
import { useStore } from '../lib/store';
import { ELEVATION, FONTS, PALETTES, Palette, RADIUS, resolveScheme, SIZE } from './theme';

export type IconName = React.ComponentProps<typeof Ionicons>['name'];

export function useTheme(): Palette & { scale: number } {
  const { state } = useStore();
  const system = useColorScheme();
  return { ...PALETTES[resolveScheme(state.settings.theme, system)], scale: state.settings.fontScale };
}

// ---------- Text ----------
type Variant = 'display' | 'title' | 'heading' | 'body' | 'small' | 'label' | 'reading' | 'readingTitle';
const VARIANTS: Record<Variant, TextStyle> = {
  // Advent Sans carries the display moments; Open Sans does the work everywhere else.
  display: { fontFamily: FONTS.display, fontSize: SIZE['3xl'], lineHeight: 38 },
  title: { fontFamily: FONTS.display, fontSize: SIZE['2xl'], lineHeight: 30 },
  heading: { fontFamily: FONTS.uiBold, fontSize: SIZE.base, lineHeight: 22 },
  body: { fontFamily: FONTS.ui, fontSize: 15, lineHeight: 22 },
  small: { fontFamily: FONTS.ui, fontSize: 13, lineHeight: 18 },
  label: { fontFamily: FONTS.uiBold, fontSize: SIZE.xs, lineHeight: 16, letterSpacing: 1, textTransform: 'uppercase' },
  reading: { fontFamily: FONTS.reading, fontSize: SIZE.lg, lineHeight: 30 },
  readingTitle: { fontFamily: FONTS.display, fontSize: 28, lineHeight: 34 },
};

export function T({ v = 'body', soft, faint, color, style, ...rest }: TextProps & { v?: Variant; soft?: boolean; faint?: boolean; color?: string }) {
  const t = useTheme();
  const base = VARIANTS[v];
  const scaled = v === 'reading' || v === 'readingTitle'
    ? { fontSize: (base.fontSize ?? 16) * t.scale, lineHeight: (base.lineHeight ?? 24) * t.scale }
    : null;
  return <Text {...rest} style={[base, scaled, { color: color ?? (faint ? t.textFaint : soft ? t.textSoft : t.text) }, style]} />;
}

// ---------- Layout ----------
export function Screen({ children, scroll = true, style, contentStyle, scrollRef, ...rest }: {
  children: React.ReactNode; scroll?: boolean; style?: StyleProp<ViewStyle>; contentStyle?: StyleProp<ViewStyle>;
  scrollRef?: React.Ref<ScrollViewInstance>;
} & ScrollViewProps) {
  const t = useTheme();
  if (!scroll) return <View style={[{ flex: 1, backgroundColor: t.bg }, style]}>{children}</View>;
  return (
    <ScrollView
      ref={scrollRef}
      style={[{ flex: 1, backgroundColor: t.bg }, style]}
      contentContainerStyle={[{ padding: 20, paddingBottom: 48 }, contentStyle]}
      keyboardShouldPersistTaps="handled"
      {...rest}
    >
      {children}
    </ScrollView>
  );
}

export function Header({ title, subtitle, back = true, right, onTitlePress, large }: {
  title?: string; subtitle?: string; back?: boolean; right?: React.ReactNode; onTitlePress?: () => void; large?: boolean;
}) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const online = useOnline();
  return (
    <View style={{ paddingTop: insets.top + 6, backgroundColor: t.bg, borderBottomWidth: large ? 0 : StyleSheet.hairlineWidth, borderColor: t.border }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, minHeight: 50, gap: 4 }}>
        {back ? (
          <IconButton name="chevron-back" label="Back" onPress={() => (router.canGoBack() ? router.back() : router.navigate('/'))} />
        ) : <View style={{ width: 8 }} />}
        <Pressable onPress={onTitlePress} disabled={!onTitlePress} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 4 }} accessibilityRole={onTitlePress ? 'button' : 'header'}>
          <View style={{ flexShrink: 1 }}>
            {!!title && <T v={large ? 'display' : 'heading'} numberOfLines={1}>{title}</T>}
            {!!subtitle && <T v="small" faint numberOfLines={1}>{subtitle}</T>}
          </View>
          {onTitlePress && <Ionicons name="chevron-down" size={16} color={t.textSoft} />}
        </Pressable>
        {!online && <OfflinePill />}
        {right}
      </View>
    </View>
  );
}

export function OfflinePill() {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: t.c.secondaryContainer, borderRadius: RADIUS.pill, paddingHorizontal: 8, paddingVertical: 4 }} accessibilityLabel="You are offline">
      <Ionicons name="cloud-offline-outline" size={13} color={t.c.onSecondaryContainer} />
      <T v="small" color={t.c.onSecondaryContainer} style={{ fontSize: 12 }}>Offline</T>
    </View>
  );
}

export function IconButton({ name, label, onPress, color, size = 22, active, style }: {
  name: IconName; label: string; onPress?: () => void; color?: string; size?: number; active?: boolean; style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      style={({ pressed }) => [{ width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: active ? t.accentSoft : pressed ? t.surfaceAlt : 'transparent' }, style]}
    >
      <Ionicons name={name} size={size} color={color ?? (active ? t.onAccentSoft : t.text)} />
    </Pressable>
  );
}

export function Card({ children, onPress, style, tint, accessibilityLabel }: {
  children: React.ReactNode; onPress?: () => void; style?: StyleProp<ViewStyle>; tint?: string; accessibilityLabel?: string;
}) {
  const t = useTheme();
  // Filled card on a soft tint, no outline: the surface step does the separating.
  const base: ViewStyle = { backgroundColor: tint ?? t.surface, borderRadius: RADIUS.md, padding: 16 };
  if (!onPress) return <View style={[base, style]}>{children}</View>;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [base, { opacity: pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.99 : 1 }] }, style]}>
      {children}
    </Pressable>
  );
}

export function Chip({ label, active, onPress, icon }: { label: string; active?: boolean; onPress?: () => void; icon?: IconName }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: !!active }}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, height: 34, borderRadius: RADIUS.pill, backgroundColor: active ? t.accent : pressed ? t.surfaceAlt : t.surface, borderWidth: active ? 0 : StyleSheet.hairlineWidth, borderColor: t.border })}>
      {icon && <Ionicons name={icon} size={15} color={active ? t.onAccent : t.textSoft} />}
      <Text style={{ fontFamily: FONTS.uiMedium, fontSize: 14, color: active ? t.onAccent : t.text }}>{label}</Text>
    </Pressable>
  );
}

export function Button({ label, onPress, kind = 'primary', icon, disabled, style }: {
  label: string; onPress?: () => void; kind?: 'primary' | 'secondary' | 'ghost'; icon?: IconName; disabled?: boolean; style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const bg = kind === 'primary' ? t.accent : kind === 'secondary' ? t.accentSoft : 'transparent';
  const fg = kind === 'primary' ? t.onAccent : kind === 'secondary' ? t.onAccentSoft : t.accent;
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [{ height: 48, borderRadius: RADIUS.pill, backgroundColor: bg, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 20, opacity: disabled ? 0.4 : pressed ? 0.85 : 1 }, style]}>
      {icon && <Ionicons name={icon} size={18} color={fg} />}
      <Text style={{ fontFamily: FONTS.uiBold, fontSize: 15, color: fg }}>{label}</Text>
    </Pressable>
  );
}

export function Row({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 8 }, style]}>{children}</View>;
}

export function ListItem({ title, subtitle, onPress, left, right, numberOfLines = 1 }: {
  title: string; subtitle?: string; onPress?: () => void; left?: React.ReactNode; right?: React.ReactNode; numberOfLines?: number;
}) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="button"
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 4, backgroundColor: pressed ? t.surfaceAlt : 'transparent', borderRadius: 10 })}>
      {left}
      <View style={{ flex: 1 }}>
        <T v="body" numberOfLines={1} style={{ fontFamily: FONTS.uiMedium }}>{title}</T>
        {!!subtitle && <T v="small" soft numberOfLines={numberOfLines}>{subtitle}</T>}
      </View>
      {right ?? (onPress ? <Ionicons name="chevron-forward" size={18} color={t.textFaint} /> : null)}
    </Pressable>
  );
}

export function Divider() {
  const t = useTheme();
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: t.border, marginVertical: 4 }} />;
}

export function SectionLabel({ children, action, onAction }: { children: string; action?: string; onAction?: () => void }) {
  const t = useTheme();
  return (
    <Row style={{ justifyContent: 'space-between', marginTop: 24, marginBottom: 10 }}>
      <T v="label" faint>{children}</T>
      {action && <Pressable onPress={onAction} accessibilityRole="button"><T v="small" color={t.link} style={{ fontFamily: FONTS.uiMedium }}>{action}</T></Pressable>}
    </Row>
  );
}

export function Loading({ label = 'Loading…' }: { label?: string }) {
  const t = useTheme();
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40, gap: 12, backgroundColor: t.bg }}>
      <ActivityIndicator color={t.accent} />
      <T v="small" soft>{label}</T>
    </View>
  );
}

export function Empty({ icon, title, body, action, onAction }: { icon: IconName; title: string; body?: string; action?: string; onAction?: () => void }) {
  const t = useTheme();
  return (
    <View style={{ alignItems: 'center', padding: 32, gap: 8 }}>
      <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: t.surfaceAlt, alignItems: 'center', justifyContent: 'center', marginBottom: 4 }}>
        <Ionicons name={icon} size={26} color={t.textSoft} />
      </View>
      <T v="heading" style={{ textAlign: 'center' }}>{title}</T>
      {!!body && <T v="small" soft style={{ textAlign: 'center', maxWidth: 300 }}>{body}</T>}
      {action && <Button label={action} kind="secondary" onPress={onAction} style={{ marginTop: 8 }} />}
    </View>
  );
}

export function LoadError({ error }: { error: Error }) {
  const offline = error.name === 'Error' && /not downloaded/.test(error.message);
  return (
    <Empty icon={offline ? 'cloud-offline-outline' : 'alert-circle-outline'}
      title={offline ? 'Not available offline' : 'Couldn’t load this'}
      body={offline ? `${error.message} Download it in Downloads to read without internet.` : error.message}
      action="Open Downloads" onAction={() => router.push('/downloads')} />
  );
}

/** Bottom sheet built on Modal (works on web and native). */
/** `floating`: for one-off moments (a single step, info, a quick setting) the sheet is inset from the
 *  screen edges with all corners rounded, so it reads as a card over the page. Leave it off for
 *  browsing sheets (long pickers), which run edge to edge. */
export function Sheet({ visible, onClose, title, children, floating }: { visible: boolean; onClose: () => void; title?: string; children: React.ReactNode; floating?: boolean }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const shape: ViewStyle = floating
    ? { marginHorizontal: 12, marginBottom: Math.max(insets.bottom, 12), borderRadius: RADIUS.xl, paddingBottom: 20, ...ELEVATION[4] }
    : { borderTopLeftRadius: RADIUS.lg, borderTopRightRadius: RADIUS.lg, paddingBottom: insets.bottom + 20 };
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: t.scrim }} onPress={onClose} accessibilityLabel="Close" />
      <View style={{ flex: 1 }} pointerEvents="none" />
      <View style={[{ backgroundColor: t.c.surfaceContainerLow, paddingHorizontal: 20, paddingTop: 10, maxHeight: '85%' }, shape]}>
        <View style={{ alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: t.c.outlineVariant, marginBottom: 12 }} />
        {title && (
          <Row style={{ justifyContent: 'space-between', marginBottom: 12 }}>
            <T v="heading">{title}</T>
            <IconButton name="close" label="Close" onPress={onClose} size={20} />
          </Row>
        )}
        {children}
      </View>
    </Modal>
  );
}

export function Segmented<K extends string>({ options, value, onChange }: { options: { key: K; label: string }[]; value: K; onChange: (k: K) => void }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', backgroundColor: t.surfaceAlt, borderRadius: RADIUS.pill, padding: 3 }}>
      {options.map((o) => (
        <Pressable key={o.key} onPress={() => onChange(o.key)} accessibilityRole="tab" accessibilityState={{ selected: value === o.key }}
          style={{ flex: 1, height: 34, borderRadius: RADIUS.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: value === o.key ? t.c.surfaceContainerLowest : 'transparent', ...(value === o.key ? ELEVATION[1] : null) }}>
          <Text style={{ fontFamily: value === o.key ? FONTS.uiBold : FONTS.uiMedium, fontSize: 14, color: value === o.key ? t.text : t.textSoft }}>{o.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export function Toast({ message }: { message: string | null }) {
  const t = useTheme();
  if (!message) return null;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', bottom: 24, left: 0, right: 0, alignItems: 'center' }}>
      <View style={{ backgroundColor: t.c.inverseSurface, paddingHorizontal: 16, paddingVertical: 10, borderRadius: RADIUS.pill, ...ELEVATION[2] }}>
        <Text style={{ color: t.c.inverseOnSurface, fontFamily: FONTS.uiMedium, fontSize: 14 }}>{message}</Text>
      </View>
    </View>
  );
}

export function useToast(): [string | null, (m: string) => void] {
  const [msg, setMsg] = React.useState<string | null>(null);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const show = React.useCallback((m: string) => {
    setMsg(m);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setMsg(null), 1800);
  }, []);
  return [msg, show];
}
