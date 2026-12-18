// The app's guide: "Lamp", a small oil lamp (Psalm 119:105, "Thy word is a lamp unto my feet").
// Original artwork drawn here, plus the speech bubble it talks through and the progress ring.
import React from 'react';
import { Text, View, ViewStyle } from 'react-native';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import { useTheme } from './kit';
import { FONTS, RADIUS } from './theme';

export function Lamp({ size = 56, lit = true }: { size?: number; lit?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" accessibilityElementsHidden importantForAccessibility="no">
      {/* flame on the spout */}
      {lit && <Path d="M57 13c3.6 5.2 6.4 9.4 5.3 13.6C61.4 30 59 31.6 56.4 31.6c-3 0-5.3-2.3-5-5.6.3-3.6 3.6-6.6 5.6-13z" fill="#FFB020" />}
      {lit && <Path d="M56.6 21c1.6 2.6 2.8 4.6 2.2 6.4-.4 1.4-1.5 2.1-2.6 2.1-1.4 0-2.4-1.1-2.2-2.6.2-1.6 1.6-3 2.6-5.9z" fill="#FF7A1A" />}
      {/* handle */}
      <Circle cx={9.5} cy={41} r={5.2} fill="none" stroke="#4B2FB8" strokeWidth={3.2} />
      {/* spout */}
      <Path d="M44 36l13.5-4.4c1.4-.4 2.3 1.3 1.2 2.2L49 44z" fill="#5B3FD0" />
      {/* body */}
      <Ellipse cx={30} cy={44} rx={21} ry={13} fill="#6A4BD8" />
      <Ellipse cx={30} cy={36.5} rx={11} ry={3} fill="#8A70E6" />
      {/* happy closed eyes and cheeks */}
      <Path d="M21.5 45.5q3-3.6 6 0M33 45.5q3-3.6 6 0" stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round" fill="none" />
      <Circle cx={19.5} cy={50} r={2.2} fill="#F29BD1" opacity={0.85} />
      <Circle cx={41} cy={50} r={2.2} fill="#F29BD1" opacity={0.85} />
      {/* foot */}
      <Ellipse cx={30} cy={58.5} rx={11} ry={2.8} fill="#4B2FB8" />
    </Svg>
  );
}

/** Lamp plus a speech bubble pointing at it. */
export function GuideSays({ children, size = 52, style, bubble }: { children: React.ReactNode; size?: number; style?: ViewStyle; bubble?: string }) {
  const t = useTheme();
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'flex-end', gap: 10 }, style]}>
      <Lamp size={size} />
      <View style={{ flex: 1 }}>
        <View style={{ backgroundColor: bubble ?? t.c.surfaceContainerLowest, borderRadius: RADIUS.lg, borderBottomLeftRadius: 6, paddingHorizontal: 16, paddingVertical: 12, borderWidth: t.dark ? 1 : 0, borderColor: t.border }}>
          <Text style={{ fontFamily: FONTS.uiBold, fontSize: 17, lineHeight: 23, color: t.text }}>{children}</Text>
        </View>
      </View>
    </View>
  );
}

/** Circular progress (0 to 1). */
export function Ring({ value, size = 30, stroke = 3.5, color, track, children }: { value: number; size?: number; stroke?: number; color: string; track: string; children?: React.ReactNode }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        {v > 0 && <Circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeDasharray={`${circ * v} ${circ}`} />}
      </Svg>
      {children}
    </View>
  );
}

/** Short segment dashes for a step-by-step flow. */
export function StepDashes({ count, current }: { count: number; current: number }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: 6 }} accessibilityLabel={`Step ${current + 1} of ${count}`}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={{ width: 22, height: 4, borderRadius: 2, backgroundColor: i <= current ? t.accent : t.surfaceAlt }} />
      ))}
    </View>
  );
}
