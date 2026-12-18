import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Text, View } from 'react-native';
import { RESOURCES } from '../../../lib/content';
import { useStore } from '../../../lib/store';
import { Card, Header, IconButton, ListItem, Row, Screen, SectionLabel, T, useTheme } from '../../../ui/kit';
import { coverColor, FONTS, ON_COVER, ON_COVER_SOFT, RADIUS } from '../../../ui/theme';

const BOOK_COVER: Record<string, string> = { ed: 'secondary', gc: 'maroon' };
const COMING = ['Steps to Christ', 'The Desire of Ages', 'Patriarchs and Prophets', 'Prophets and Kings', 'The Acts of the Apostles', 'Christ’s Object Lessons'];

export default function Library() {
  const t = useTheme();
  const { state } = useStore();
  const books = RESOURCES.filter((r) => r.kind === 'egw');
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Header back={false} title="Library" subtitle="Ellen G. White writings" right={<IconButton name="search" label="Search" onPress={() => router.push('/search')} />} />
      <Screen>
        <View style={{ flexDirection: 'row', gap: 14 }}>
          {books.map((b) => {
            const pos = state.egwPositions[b.id];
            const downloaded = !!state.downloads[b.id];
            return (
              <Card key={b.id} style={{ flex: 1, padding: 0, overflow: 'hidden' }} onPress={() => router.push({ pathname: '/library/book', params: { book: b.id } })} accessibilityLabel={`Open ${b.title}`}>
                <View style={{ height: 150, backgroundColor: coverColor(BOOK_COVER[b.id]), padding: 14, justifyContent: 'space-between' }}>
                  <Text style={{ fontFamily: FONTS.uiBold, fontSize: 10, letterSpacing: 1, color: ON_COVER_SOFT, textTransform: 'uppercase' }}>Ellen G. White</Text>
                  <Text style={{ fontFamily: FONTS.display, fontSize: 20, lineHeight: 24, color: ON_COVER }}>{b.title}</Text>
                </View>
                <View style={{ padding: 12, gap: 4 }}>
                  <T v="small" soft>{pos ? `Continue · ch. ${pos}` : b.subtitle}</T>
                  <Row style={{ gap: 4 }}>
                    <Ionicons name={downloaded ? 'checkmark-circle' : 'cloud-download-outline'} size={14} color={downloaded ? t.accent : t.textFaint} />
                    <T v="small" faint style={{ fontSize: 12 }}>{downloaded ? 'Available offline' : 'Online only'}</T>
                  </Row>
                </View>
              </Card>
            );
          })}
        </View>
        <SectionLabel>Coming once rights are verified</SectionLabel>
        {COMING.map((c) => (
          <ListItem key={c} title={c} subtitle="Coming soon"
            left={<View style={{ width: 36, height: 46, borderRadius: 4, backgroundColor: t.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="book-outline" size={16} color={t.textFaint} /></View>}
            right={<Ionicons name="time-outline" size={16} color={t.textFaint} />} />
        ))}
        <View style={{ marginTop: 16, padding: 14, borderRadius: RADIUS.md, backgroundColor: t.surfaceAlt }}>
          <T v="small" soft>Books here are public-domain first editions (Education, 1903; The Great Controversy, 1911). References use chapter and paragraph numbers, not the standard EGW page codes.</T>
        </View>
      </Screen>
    </View>
  );
}
