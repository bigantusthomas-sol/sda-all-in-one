import { Stack } from 'expo-router';
import React from 'react';
import { useTheme } from '../../../ui/kit';

export default function LessonsStack() {
  const t = useTheme();
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: t.bg } }} />;
}
