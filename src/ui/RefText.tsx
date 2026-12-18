import { router } from 'expo-router';
import React from 'react';
import { Text } from 'react-native';
import { splitRefs } from '../content/lessons';
import { T, useTheme } from './kit';
import { FONTS } from './theme';

/** Paragraph with tappable [[Bible references]]. Refs open as a stacked "peek" screen in the current tab. */
export function RefText({ text, base = '/lessons' }: { text: string; base?: string }) {
  const t = useTheme();
  return (
    <T v="reading">
      {splitRefs(text).map((seg, i) => seg.ref ? (
        <Text key={i} onPress={() => router.push({ pathname: `${base}/passage` as '/lessons/passage', params: { ref: seg.ref } })}
          accessibilityRole="link" accessibilityLabel={`Open ${seg.ref}`}
          style={{ color: t.link, fontFamily: FONTS.readingBold, textDecorationLine: 'underline', textDecorationColor: t.accentSoft }}>
          {seg.text}
        </Text>
      ) : <Text key={i}>{seg.text}</Text>)}
    </T>
  );
}
