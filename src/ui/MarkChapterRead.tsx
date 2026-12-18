import { router } from 'expo-router';
import React from 'react';
import { chapterKey, goalFor, useReadingPlan, ymd } from '../lib/readingPlan';
import { Button } from './kit';

/** End-of-chapter button: counts the chapter toward the reading plan and the streak. */
export function MarkChapterRead({ book, chapter }: { book: number; chapter: number }) {
  const { state, status, toggleRead } = useReadingPlan();
  const done = status.read.has(chapterKey({ book, chapter }));
  const onPress = () => {
    const nowRead = toggleRead({ book, chapter });
    const today = ymd();
    const count = (state.reading.log[today]?.length ?? 0) + (nowRead ? 1 : -1);
    if (nowRead && status.plan && count >= goalFor(state, today) && state.reading.celebrated !== today) setTimeout(() => router.push('/streak'), 350);
  };
  return (
    <Button style={{ marginTop: 28 }} kind={done ? 'secondary' : 'primary'} icon={done ? 'checkmark-circle' : 'checkmark'}
      label={done ? 'Chapter read' : 'Mark chapter as read'} onPress={onPress} />
  );
}
