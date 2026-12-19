import {
  OpenSans_400Regular, OpenSans_400Regular_Italic, OpenSans_500Medium, OpenSans_600SemiBold, OpenSans_700Bold, useFonts,
} from '@expo-google-fonts/open-sans';
import { Ionicons } from '@expo/vector-icons';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { Platform, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import '../lib/install'; // registers the browser's install prompt listener early
import { download, isDownloaded, isOffline, pruneStaleDownloads, RESOURCES } from '../lib/content';
import { StoreProvider, useStore } from '../lib/store';
import { useTheme } from '../ui/kit';

function CoreDownloads() {
  // Core resources (KJV + Education) are fetched into offline storage on first launch,
  // so lessons, verse of the day and search work offline from day one (PRD §9).
  const { ready, update } = useStore();
  useEffect(() => {
    if (!ready || isOffline()) return;
    (async () => {
      // Updated content files replace older offline copies: re-download anything that was
      // downloaded before, plus the core set.
      const stale = await pruneStaleDownloads().catch(() => [] as string[]);
      const want = RESOURCES.filter((r) => r.core || stale.includes(r.id));
      for (const r of want) {
        if (Platform.OS === 'web' && (await isDownloaded(r.id))) continue;
        try {
          const bytes = await download(r.id);
          update((s) => ({ ...s, downloads: { ...s.downloads, [r.id]: { at: Date.now(), bytes } } }));
        } catch { /* retried next launch */ }
      }
    })();
  }, [ready, update]);
  return null;
}

/** Phones resume a home-screen app instead of restarting it, so look for a newer deploy at launch,
 *  whenever the app comes back to the front, and every 30 minutes. If there is one, drop the
 *  saved app files and reload once. Reading progress, notes and settings are untouched. */
function watchForUpdates() {
  const running = document.querySelector('meta[name="app-version"]')?.getAttribute('content');
  if (!running) return;
  let busy = false;
  const check = async () => {
    if (busy || !navigator.onLine) return;
    busy = true;
    navigator.serviceWorker.controller?.postMessage('top-up'); // fill in any files a weak connection missed
    try {
      const res = await fetch('/version.json', { cache: 'no-store' });
      const { version } = await res.json();
      if (!version || version === running || sessionStorage.getItem('sda-reloaded-for') === version) return;
      sessionStorage.setItem('sda-reloaded-for', version); // never loop if something goes wrong
      const reg = await navigator.serviceWorker.getRegistration();
      await reg?.update().catch(() => {});
      for (const k of await caches.keys()) if (k.startsWith('sda-shell-')) await caches.delete(k);
      location.reload();
    } catch {
      // offline or server hiccup: keep the version in hand
    } finally {
      busy = false;
    }
  };
  const onVisible = () => { if (document.visibilityState === 'visible') check(); };
  check();
  document.addEventListener('visibilitychange', onVisible);
  window.addEventListener('focus', check);
  window.addEventListener('pageshow', check);
  const timer = setInterval(check, 30 * 60 * 1000);
  return () => {
    document.removeEventListener('visibilitychange', onVisible);
    window.removeEventListener('focus', check);
    window.removeEventListener('pageshow', check);
    clearInterval(timer);
  };
}

function ServiceWorker() {
  useEffect(() => {
    if (Platform.OS !== 'web' || __DEV__ || typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register('/sw.js').catch(() => {});
    return watchForUpdates();
  }, []);
  return null;
}

// Native-feel fixes for the web app on phones (mobile-native skill): taps fire at once,
// long-press doesn't select control labels, and the status bar follows the app's own theme.
const WEB_CSS = `
html { -webkit-text-size-adjust: 100%; }
a, button, [role="button"], [role="tab"], [role="link"], [role="radio"] { touch-action: manipulation; }
button, [role="button"], [role="tab"], [role="radio"] { user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
`;
function WebPolish({ bg }: { bg: string }) {
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    if (!document.getElementById('sda-native-feel')) {
      const style = document.createElement('style');
      style.id = 'sda-native-feel';
      style.textContent = WEB_CSS;
      document.head.appendChild(style);
    }
  }, []);
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    // The in-app theme can differ from the phone's, so set one theme-color for whatever is showing.
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.remove());
    const meta = document.createElement('meta');
    meta.name = 'theme-color';
    meta.content = bg;
    document.head.appendChild(meta);
    document.documentElement.style.background = bg;
    document.body.style.background = bg;
  }, [bg]);
  return null;
}

function Shell() {
  const t = useTheme();
  const { ready } = useStore();
  if (!ready) return <View style={{ flex: 1, backgroundColor: t.bg }} />;
  return (
    <>
      <StatusBar style={t.dark ? 'light' : 'dark'} />
      <CoreDownloads />
      <ServiceWorker />
      <WebPolish bg={t.bg} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: t.bg } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="search" options={{ animation: 'fade_from_bottom' }} />
        <Stack.Screen name="study" />
        <Stack.Screen name="downloads" />
        <Stack.Screen name="about" />
        <Stack.Screen name="plan" />
        <Stack.Screen name="streak" options={{ animation: 'fade', gestureEnabled: false }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  const [loaded] = useFonts({
    OpenSans_400Regular, OpenSans_400Regular_Italic, OpenSans_500Medium, OpenSans_600SemiBold, OpenSans_700Bold,
    // Advent Sans Logo (SIL Open Font License 1.1), the Adventist display face.
    AdventSans: require('../../assets/fonts/AdventSans-Logo.otf'),
    ...Ionicons.font,
  });
  if (!loaded) return null;
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <Shell />
      </StoreProvider>
    </SafeAreaProvider>
  );
}
