import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import Svg, { Ellipse, Line, Text as SvgText } from 'react-native-svg';
import { HYMNS, hymnByNumber, hymnIndex } from '../../../content/hymns';
import { useStore } from '../../../lib/store';
import { Button, Card, Empty, Header, IconButton, Row, Screen, Segmented, T, Toast, useTheme, useToast } from '../../../ui/kit';
import { ImmersiveExit } from '../../../ui/ImmersiveExit';
import { useImmersiveScreen } from '../../../lib/immersive';
import { NoteSheet } from '../../../ui/NoteSheet';
import { ReadingSettings } from '../../../ui/ReadingSettings';
import { FONTS, RADIUS } from '../../../ui/theme';

export default function HymnScreen() {
  const t = useTheme();
  const { number } = useLocalSearchParams<{ number: string }>();
  const n = Number(number);
  const hymn = hymnByNumber(n);
  const { state, toggleFavouriteHymn, pushHistory, noteFor } = useStore();
  const [view, setView] = useState<'lyrics' | 'score'>('lyrics');
  const [aa, setAa] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [toast, showToast] = useToast();
  const [full, setFull] = useImmersiveScreen();

  useEffect(() => { if (hymn) pushHistory({ kind: 'hymn', key: String(hymn.number), label: `${hymn.number} · ${hymn.title}` }); }, [n]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!hymn) return <View style={{ flex: 1, backgroundColor: t.bg }}><Header title={`Hymn ${number}`} /><Empty icon="musical-notes-outline" title="Hymn not found" body="This number isn’t in the sample hymnal." /></View>;

  const i = hymnIndex(n);
  const prev = HYMNS[i - 1];
  const next = HYMNS[i + 1];
  const fav = state.favouriteHymns.includes(n);
  const label = `Hymn ${hymn.number} · ${hymn.title}`;
  const nav = (h?: typeof hymn) => h && router.replace(`/hymnal/${h.number}`);

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      {!full && <Header title={`${hymn.number}`} subtitle={hymn.title}
        right={<Row style={{ gap: 0 }}>
          <IconButton name="expand-outline" label="Full screen" onPress={() => setFull(true)} />
          <IconButton name={fav ? 'heart' : 'heart-outline'} label={fav ? 'Remove from favourites' : 'Add to favourites'} color={fav ? t.danger : undefined}
            onPress={() => { toggleFavouriteHymn(n); showToast(fav ? 'Removed from favourites' : 'Added to favourites'); }} />
          <IconButton name={noteFor('hymn', String(n)) ? 'create' : 'create-outline'} label="Note" onPress={() => setNoteOpen(true)} />
          <IconButton name="text-outline" label="Reading appearance" onPress={() => setAa(true)} />
        </Row>} />}
      <Screen contentStyle={{ paddingBottom: 170 }}>
        <View style={{ alignItems: 'center', marginBottom: 18 }}>
          <View style={{ backgroundColor: t.accentSoft, paddingHorizontal: 14, paddingVertical: 4, borderRadius: RADIUS.pill, marginBottom: 10 }}>
            <Text style={{ fontFamily: FONTS.uiBold, color: t.accent, fontSize: 13 }}>No. {hymn.number}</Text>
          </View>
          <T v="readingTitle" style={{ textAlign: 'center' }}>{hymn.title}</T>
          {!!hymn.author && <T v="small" soft style={{ marginTop: 6, textAlign: 'center' }}>Words: {hymn.author}</T>}
        </View>
        <Segmented options={[{ key: 'lyrics', label: 'Lyrics' }, { key: 'score', label: 'Score' }]} value={view} onChange={setView} />
        {view === 'lyrics' && !hymn.hasWords ? (
          <View style={{ marginTop: 22, backgroundColor: t.surface, borderRadius: RADIUS.lg, padding: 20 }}>
            <T v="label" faint>First line</T>
            <T v="reading" style={{ marginTop: 6, fontFamily: FONTS.readingItalic }}>{hymn.firstLine}</T>
            <View style={{ height: 1, backgroundColor: t.border, marginVertical: 16 }} />
            <Row style={{ alignItems: 'flex-start', gap: 12 }}>
              <Ionicons name="book-outline" size={20} color={t.accent} style={{ marginTop: 2 }} />
              <T v="body" soft style={{ flex: 1 }}>The words of this hymn are still under copyright, so they can’t be shown here yet. Sing it from your printed SDA Hymnal, number {hymn.number}.</T>
            </Row>
          </View>
        ) : view === 'lyrics' ? (
          <View style={{ marginTop: 22, gap: 22 }}>
            {hymn.verses.map((verse, vi) => (
              <View key={vi} style={{ gap: 14 }}>
                <Row style={{ alignItems: 'flex-start', gap: 14 }}>
                  <Text style={{ fontFamily: FONTS.uiBold, color: t.accent, fontSize: 14 * t.scale, lineHeight: 28 * t.scale, width: 16 }}>{vi + 1}</Text>
                  <View style={{ flex: 1 }}>{verse.map((l, li) => <T key={li} v="reading" style={{ lineHeight: 28 * t.scale }}>{l}</T>)}</View>
                </Row>
                {hymn.refrain && vi === 0 && (
                  <View style={{ marginLeft: 30, paddingLeft: 14, borderLeftWidth: 2, borderColor: t.accent }}>
                    <T v="label" color={t.accent} style={{ marginBottom: 4 }}>Refrain</T>
                    {hymn.refrain.map((l, li) => <T key={li} v="reading" style={{ fontFamily: FONTS.readingItalic, lineHeight: 28 * t.scale }}>{l}</T>)}
                  </View>
                )}
              </View>
            ))}
            {hymn.refrain && hymn.verses.length > 1 && <T v="small" faint style={{ marginLeft: 30 }}>Sing the refrain after each verse.</T>}
          </View>
        ) : <ScorePlaceholder />}
        <Row style={{ marginTop: 32, justifyContent: 'space-between' }}>
          <Button kind="secondary" icon="chevron-back" label={prev ? `${prev.number}` : '—'} disabled={!prev} onPress={() => nav(prev)} />
          <T v="small" faint>{i + 1} of {HYMNS.length}</T>
          <Button kind="secondary" icon="chevron-forward" label={next ? `${next.number}` : '—'} disabled={!next} onPress={() => nav(next)} />
        </Row>
        <T v="small" faint style={{ marginTop: 20, textAlign: 'center' }}>{hymn.hasWords ? `Seventh-day Adventist Hymnal, no. ${hymn.number}. Public-domain words${hymn.source?.startsWith('Christ in Song') ? ` (also ${hymn.source}, 1908)` : ''}.` : `Seventh-day Adventist Hymnal, no. ${hymn.number}.`}</T>
      </Screen>
      {!full && <AudioBar title={hymn.title} key={n} />}
      {full && <ImmersiveExit onPress={() => setFull(false)} />}
      <ReadingSettings visible={aa} onClose={() => setAa(false)} />
      <NoteSheet visible={noteOpen} onClose={() => setNoteOpen(false)} kind="hymn" noteKey={String(n)} label={label} onSaved={showToast} />
      <Toast message={toast} />
    </View>
  );
}

function ScorePlaceholder() {
  const t = useTheme();
  const [zoom, setZoom] = useState(1);
  const W = 640 * zoom;
  const staff = (y0: number) => [0, 1, 2, 3, 4].map((k) => <Line key={`${y0}-${k}`} x1={10} x2={630} y1={y0 + k * 10} y2={y0 + k * 10} stroke={t.textSoft} strokeWidth={1} />);
  const notes = (y0: number, seed: number) => Array.from({ length: 14 }, (_, k) => {
    const pos = ((k * 7 + seed) % 9) - 1;
    return <Ellipse key={k} cx={60 + k * 40} cy={y0 + 40 - pos * 5} rx={6} ry={4.5} fill={t.text} />;
  });
  return (
    <View style={{ marginTop: 20 }}>
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <ScrollView horizontal contentContainerStyle={{ padding: 12 }}>
          <Svg width={W} height={260 * zoom} viewBox="0 0 640 260">
            {[20, 100, 180].map((y, r) => (
              <React.Fragment key={y}>
                {staff(y)}
                <SvgText x={14} y={y + 34} fontSize={34} fill={t.textSoft}>𝄞</SvgText>
                {notes(y, r * 3)}
                <Line x1={630} x2={630} y1={y} y2={y + 40} stroke={t.textSoft} />
              </React.Fragment>
            ))}
          </Svg>
        </ScrollView>
      </Card>
      <Row style={{ justifyContent: 'space-between', marginTop: 10 }}>
        <T v="small" faint style={{ flex: 1 }}>Placeholder notation. Licensed score images will be shown here.</T>
        <IconButton name="remove" label="Zoom out" onPress={() => setZoom((z) => Math.max(0.6, z - 0.2))} />
        <IconButton name="add" label="Zoom in" onPress={() => setZoom((z) => Math.min(2.4, z + 0.2))} />
      </Row>
    </View>
  );
}

/** Demo audio player: the controls work, but no recording is licensed yet (PRD §6.8). */
function AudioBar({ title }: { title: string }) {
  const t = useTheme();
  const LEN = 150;
  const [pos, setPos] = useState(0);
  const [playing, setPlaying] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => {
    if (!playing) return;
    timer.current = setInterval(() => setPos((p) => { if (p + 1 >= LEN) { setPlaying(false); return LEN; } return p + 1; }), 1000);
    return () => { if (timer.current) clearInterval(timer.current); };
  }, [playing]);
  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  return (
    <View style={{ position: 'absolute', left: 12, right: 12, bottom: 12, backgroundColor: t.surface, borderRadius: RADIUS.lg, padding: 12, borderWidth: 1, borderColor: t.border, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 14, elevation: 5 }}>
      <Row style={{ gap: 12 }}>
        <Pressable onPress={() => { if (pos >= LEN) setPos(0); setPlaying((p) => !p); }} accessibilityRole="button" accessibilityLabel={playing ? 'Pause' : 'Play'}
          style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name={playing ? 'pause' : 'play'} size={20} color={t.onAccent} style={{ marginLeft: playing ? 0 : 2 }} />
        </Pressable>
        <View style={{ flex: 1, gap: 6 }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <T v="small" numberOfLines={1} style={{ fontFamily: FONTS.uiMedium, flex: 1 }}>{title}</T>
            <T v="small" faint>{fmt(pos)} / {fmt(LEN)}</T>
          </Row>
          <Pressable accessibilityLabel="Seek" onPress={(e) => {
            const w = (e.nativeEvent as unknown as { target: { offsetWidth?: number } }).target?.offsetWidth;
            const x = e.nativeEvent.locationX;
            if (w) setPos(Math.round((x / w) * LEN));
          }} style={{ height: 14, justifyContent: 'center' }}>
            <View style={{ height: 4, borderRadius: 2, backgroundColor: t.surfaceAlt }}>
              <View style={{ width: `${(pos / LEN) * 100}%`, height: 4, borderRadius: 2, backgroundColor: t.accent }} />
            </View>
          </Pressable>
          <T v="small" faint style={{ fontSize: 11 }}>Demo player · no licensed recording yet</T>
        </View>
        <IconButton name="refresh" label="Replay" onPress={() => { setPos(0); setPlaying(true); }} />
      </Row>
    </View>
  );
}
