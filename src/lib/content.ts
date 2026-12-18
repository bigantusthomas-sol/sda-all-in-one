// Content loading + offline download manager (PRD §9).
// Large libraries (Bibles, EGW books) are static JSON files under /content. A resource is
// "downloaded" when its file is stored in the Cache Storage bucket below; the service worker
// and this loader both read from it, so downloaded resources open with no network.
// Native (Expo Go) currently streams from the dev server; a file-system cache is the Phase 1 swap.
import Constants from 'expo-constants';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import VERSIONS from '../content/versions.json';

export type BibleData = { meta: ResourceMeta; books: string[][][] };
export type EgwBlock = { p?: string; h?: string };
export type EgwData = { meta: ResourceMeta & { title: string; author: string }; chapters: { title: string; paras: EgwBlock[] }[] };
export type ResourceMeta = {
  id: string; name?: string; title?: string; year: number; source: string; edition: string;
  contentType: string; importedOn: string; rights: string; offline: boolean;
};

export type Resource = {
  id: string; file: string; kind: 'bible' | 'egw'; title: string; subtitle: string;
  approxBytes: number; core?: boolean;
};

export const RESOURCES: Resource[] = [
  { id: 'kjv', file: 'bible-kjv.json', kind: 'bible', title: 'King James Version', subtitle: 'KJV · 1769 · public domain', approxBytes: 4213404, core: true },
  { id: 'asv', file: 'bible-asv.json', kind: 'bible', title: 'American Standard Version', subtitle: 'ASV · 1901 · public domain', approxBytes: 4216893 },
  { id: 'bbe', file: 'bible-bbe.json', kind: 'bible', title: 'Bible in Basic English', subtitle: 'BBE · 1965 · public domain', approxBytes: 4241908 },
  { id: 'ed', file: 'egw-ed.json', kind: 'egw', title: 'Education', subtitle: 'Ellen G. White · 1903', approxBytes: 463379, core: true },
  { id: 'gc', file: 'egw-gc.json', kind: 'egw', title: 'The Great Controversy', subtitle: 'Ellen G. White · 1911', approxBytes: 1308371 },
];

export const TRANSLATIONS = RESOURCES.filter((r) => r.kind === 'bible').map((r) => ({ id: r.id, abbr: r.id.toUpperCase(), name: r.title }));
export const resourceById = (id: string) => RESOURCES.find((r) => r.id === id);

const CACHE = 'sda-content-v1';
const hasCacheApi = Platform.OS === 'web' && typeof caches !== 'undefined';

function baseUrl() {
  if (Platform.OS === 'web') return '';
  const host = Constants.expoConfig?.hostUri;
  return host ? `http://${host}` : '';
}
const VERSION: Record<string, string> = VERSIONS;
/** Content URLs carry the file's hash, so a changed file is a new URL (and a fresh download). */
const urlFor = (r: Resource) => `${baseUrl()}/content/${r.file}?v=${VERSION[r.file] ?? '0'}`;

/** Drop offline copies of files that have since been updated. Returns the ids that were stale. */
export async function pruneStaleDownloads(): Promise<string[]> {
  if (!hasCacheApi) return [];
  const c = await caches.open(CACHE);
  const current = new Set(RESOURCES.map((r) => new URL(urlFor(r), location.origin).href));
  const stale: string[] = [];
  for (const req of await c.keys()) {
    if (current.has(req.url)) continue;
    await c.delete(req);
    const file = new URL(req.url).pathname.split('/').pop();
    const r = RESOURCES.find((x) => x.file === file);
    if (r) stale.push(r.id);
  }
  return stale;
}

const memory = new Map<string, unknown>();
const inflight = new Map<string, Promise<unknown>>();

export async function isDownloaded(id: string): Promise<boolean> {
  const r = resourceById(id);
  if (!r || !hasCacheApi) return false;
  const c = await caches.open(CACHE);
  return !!(await c.match(urlFor(r)));
}

/** Download a resource into offline storage, reporting progress 0–1. Returns bytes stored. */
export async function download(id: string, onProgress?: (p: number) => void): Promise<number> {
  const r = resourceById(id);
  if (!r) throw new Error(`Unknown resource ${id}`);
  const res = await fetch(urlFor(r), { cache: 'no-store' });
  if (!res.ok) throw new Error(`Download failed (${res.status})`);
  const total = Number(res.headers.get('content-length')) || r.approxBytes;
  let body: Blob;
  if (res.body && 'getReader' in res.body) {
    const reader = res.body.getReader();
    const chunks: Uint8Array[] = [];
    let got = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      got += value.length;
      onProgress?.(Math.min(1, got / total));
    }
    body = new Blob(chunks as BlobPart[], { type: 'application/json' });
  } else {
    body = await res.blob();
  }
  if (hasCacheApi) {
    const c = await caches.open(CACHE);
    await c.put(urlFor(r), new Response(body, { headers: { 'content-type': 'application/json' } }));
  }
  memory.set(id, JSON.parse(await body.text()));
  onProgress?.(1);
  return body.size;
}

export async function removeDownload(id: string) {
  const r = resourceById(id);
  if (!r || !hasCacheApi) return;
  const c = await caches.open(CACHE);
  await c.delete(urlFor(r));
}

/** Load a resource: memory → offline cache → network (network results are not persisted). */
export function load<T>(id: string): Promise<T> {
  if (memory.has(id)) return Promise.resolve(memory.get(id) as T);
  if (inflight.has(id)) return inflight.get(id) as Promise<T>;
  const r = resourceById(id);
  if (!r) return Promise.reject(new Error(`Unknown resource ${id}`));
  const p = (async () => {
    let res: Response | undefined;
    if (hasCacheApi) res = await (await caches.open(CACHE)).match(urlFor(r));
    if (!res) {
      if (isOffline()) throw new OfflineError(r);
      try { res = await fetch(urlFor(r)); } catch { throw new OfflineError(r); }
    }
    const data = (await res.json()) as T;
    memory.set(id, data);
    return data;
  })();
  inflight.set(id, p);
  p.finally(() => inflight.delete(id));
  return p;
}

export class OfflineError extends Error {
  constructor(public resource: Resource) { super(`${resource.title} is not downloaded and you are offline.`); }
}

export function isOffline() {
  return Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.onLine === false;
}

export function useOnline() {
  const [online, setOnline] = useState(!isOffline());
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);
  return online;
}

export type LoadState<T> = { data?: T; error?: Error; loading: boolean };

function initial<T>(id: string | undefined): LoadState<T> & { id?: string } {
  return id && memory.has(id) ? { id, data: memory.get(id) as T, loading: false } : { id, loading: !!id };
}

export function useResource<T>(id: string | undefined): LoadState<T> {
  const [s, setS] = useState(() => initial<T>(id));
  let cur = s;
  if (s.id !== id) { cur = initial<T>(id); setS(cur); }
  useEffect(() => {
    if (!id || memory.has(id)) return;
    let alive = true;
    load<T>(id).then((data) => alive && setS({ id, data, loading: false }), (error) => alive && setS({ id, error, loading: false }));
    return () => { alive = false; };
  }, [id]);
  return cur;
}

export const formatBytes = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1e3))} KB`);
