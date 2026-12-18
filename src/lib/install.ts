// "Install to home screen" support for the web app.
// Android / desktop Chrome and Edge fire `beforeinstallprompt`, which we keep and replay from a button.
// iOS has no prompt: people add it from the Share menu, so the UI shows those steps instead.
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

type PromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> };

const web = Platform.OS === 'web' && typeof window !== 'undefined';
let deferred: PromptEvent | null = null;
let installed = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

if (web) {
  // Registered at import time (from the root layout) so an early event is not missed.
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferred = e as PromptEvent;
    emit();
  });
  window.addEventListener('appinstalled', () => {
    installed = true;
    deferred = null;
    emit();
  });
}

export type Platformish = 'ios' | 'android' | 'desktop';

function detect(): { platform: Platformish; standalone: boolean; inAppBrowser: boolean } {
  if (!web) return { platform: 'desktop', standalone: true, inAppBrowser: false };
  const ua = navigator.userAgent;
  const ios = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const android = /Android/.test(ua);
  const standalone = window.matchMedia?.('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
  // In-app browsers (Instagram, Facebook, etc.) cannot add to the home screen.
  const inAppBrowser = /FBAN|FBAV|Instagram|Line\/|WhatsApp|Snapchat|TikTok/i.test(ua);
  return { platform: ios ? 'ios' : android ? 'android' : 'desktop', standalone, inAppBrowser };
}

const DISMISS_KEY = 'sda-all-in-one:install-dismissed';

export function useInstall() {
  const [, force] = useState(0);
  const [dismissed, setDismissed] = useState(() => web && localStorage.getItem(DISMISS_KEY) === '1');
  useEffect(() => {
    const l = () => force((n) => n + 1);
    listeners.add(l);
    return () => { listeners.delete(l); };
  }, []);
  const info = detect();
  const canPrompt = !!deferred;
  return {
    ...info,
    installed: installed || info.standalone,
    canPrompt,
    /** Show the install card: on a phone, or wherever the browser offers installing. */
    available: web && !installed && !info.standalone && (canPrompt || info.platform !== 'desktop'),
    dismissed,
    dismiss: () => { if (web) localStorage.setItem(DISMISS_KEY, '1'); setDismissed(true); },
    prompt: async (): Promise<boolean> => {
      if (!deferred) return false;
      const e = deferred;
      deferred = null;
      await e.prompt();
      const { outcome } = await e.userChoice;
      emit();
      return outcome === 'accepted';
    },
  };
}
