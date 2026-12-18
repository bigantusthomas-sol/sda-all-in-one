import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Platform, View } from 'react-native';
import { download, formatBytes, isDownloaded, removeDownload, RESOURCES, useOnline } from '../lib/content';
import { useStore } from '../lib/store';
import { Button, Card, Header, IconButton, Row, Screen, SectionLabel, T, useTheme } from '../ui/kit';
import { RADIUS } from '../ui/theme';

/** Central download manager (PRD §9.1). */
async function readStorage() {
  const entries = await Promise.all(RESOURCES.map(async (r) => [r.id, await isDownloaded(r.id)] as const));
  const estimate = Platform.OS === 'web' && navigator.storage?.estimate ? await navigator.storage.estimate() : {};
  return { cached: Object.fromEntries(entries) as Record<string, boolean>, estimate: estimate as { usage?: number; quota?: number } };
}

export default function Downloads() {
  const t = useTheme();
  const online = useOnline();
  const { state, update } = useStore();
  const [cached, setCached] = useState<Record<string, boolean>>({});
  const [progress, setProgress] = useState<Record<string, number>>({});
  const [error, setError] = useState<string | null>(null);
  const [estimate, setEstimate] = useState<{ usage?: number; quota?: number }>({});

  const refresh = () => readStorage().then(({ cached: c, estimate: e }) => { setCached(c); setEstimate(e); });
  useEffect(() => {
    let alive = true;
    readStorage().then(({ cached: c, estimate: e }) => { if (alive) { setCached(c); setEstimate(e); } });
    return () => { alive = false; };
  }, []);

  const get = async (id: string) => {
    setError(null);
    setProgress((p) => ({ ...p, [id]: 0 }));
    try {
      const bytes = await download(id, (v) => setProgress((p) => ({ ...p, [id]: v })));
      update((s) => ({ ...s, downloads: { ...s.downloads, [id]: { at: Date.now(), bytes } } }));
    } catch (e) {
      setError(`${RESOURCES.find((r) => r.id === id)?.title}: ${(e as Error).message}. Check your connection and try again.`);
    }
    setProgress((p) => { const n = { ...p }; delete n[id]; return n; });
    refresh();
  };
  const remove = async (id: string) => {
    await removeDownload(id);
    update((s) => { const d = { ...s.downloads }; delete d[id]; return { ...s, downloads: d }; });
    refresh();
  };

  const used = RESOURCES.filter((r) => cached[r.id]).reduce((n, r) => n + (state.downloads[r.id]?.bytes ?? r.approxBytes), 0);
  const all = RESOURCES.reduce((n, r) => n + r.approxBytes, 0);

  const section = (kind: 'bible' | 'egw', label: string) => (
    <>
      <SectionLabel>{label}</SectionLabel>
      {RESOURCES.filter((r) => r.kind === kind).map((r) => {
        const p = progress[r.id];
        const has = cached[r.id];
        return (
          <Card key={r.id} style={{ marginBottom: 10 }}>
            <Row>
              <View style={{ flex: 1 }}>
                <T v="heading">{r.title}</T>
                <T v="small" soft>{r.subtitle} · {formatBytes(state.downloads[r.id]?.bytes ?? r.approxBytes)}{r.core ? ' · included' : ''}</T>
              </View>
              {p !== undefined ? <T v="small" color={t.accent}>{Math.round(p * 100)}%</T>
                : has ? (
                  <Row style={{ gap: 0 }}>
                    <Ionicons name="checkmark-circle" size={20} color={t.accent} />
                    <IconButton name="trash-outline" label={`Remove ${r.title}`} size={19} onPress={() => remove(r.id)} />
                  </Row>
                ) : <IconButton name="cloud-download-outline" label={`Download ${r.title}`} onPress={() => get(r.id)} style={{ backgroundColor: t.accentSoft, opacity: online ? 1 : 0.4 }} color={t.accent} />}
            </Row>
            {p !== undefined && (
              <View style={{ height: 4, borderRadius: 2, backgroundColor: t.surfaceAlt, marginTop: 10 }}>
                <View style={{ width: `${p * 100}%`, height: 4, borderRadius: 2, backgroundColor: t.accent }} />
              </View>
            )}
          </Card>
        );
      })}
    </>
  );

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Header title="Downloads" subtitle={online ? 'Read without internet' : 'You’re offline — downloaded items still work'} />
      <Screen>
        <Card tint={t.accentSoft}>
          <Row style={{ justifyContent: 'space-between' }}>
            <View>
              <T v="label" color={t.accent}>Stored for offline</T>
              <T v="title" style={{ marginTop: 4 }}>{formatBytes(used)}</T>
            </View>
            <Button kind="primary" icon="download-outline" label="Download all" disabled={!online || Object.keys(progress).length > 0}
              onPress={() => RESOURCES.filter((r) => !cached[r.id]).forEach((r) => get(r.id))} />
          </Row>
          <View style={{ height: 6, borderRadius: 3, backgroundColor: t.surface, marginTop: 12 }}>
            <View style={{ width: `${Math.min(100, (used / all) * 100)}%`, height: 6, borderRadius: 3, backgroundColor: t.accent }} />
          </View>
          <T v="small" soft style={{ marginTop: 8 }}>
            {formatBytes(used)} of {formatBytes(all)} available content
            {estimate.quota ? ` · device allows ${formatBytes(estimate.quota)}` : ''}
          </T>
        </Card>
        {error && <View style={{ marginTop: 12, padding: 12, borderRadius: RADIUS.md, backgroundColor: t.surfaceAlt }}><T v="small" color={t.danger}>{error}</T></View>}
        {section('bible', 'Bible translations')}
        {section('egw', 'Ellen G. White books')}
        <SectionLabel>Always available offline</SectionLabel>
        <Card>
          <T v="body">Sabbath School lessons, the Christ in Song hymnal (947 hymns), your notes, bookmarks and highlights are built into the app.</T>
          <T v="small" faint style={{ marginTop: 6 }}>Hymn audio and score images will be downloadable here once licensed.</T>
        </Card>
        {Platform.OS !== 'web' && <T v="small" faint style={{ marginTop: 16 }}>On phones (Expo Go) this prototype streams content from the dev server; device storage comes with the Phase 1 native build.</T>}
      </Screen>
    </View>
  );
}
