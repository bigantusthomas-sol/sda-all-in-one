// Full-screen reading: when on, the bottom tab bar and the reading screen's own bars step aside.
import { useEffect, useSyncExternalStore } from 'react';

let on = false;
const subs = new Set<() => void>();
export function setImmersive(v: boolean) { if (on !== v) { on = v; subs.forEach((f) => f()); } }
export function useImmersive(): boolean {
  return useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, () => on, () => false);
}
/** Turns full screen off when the reading screen closes, so other screens never lose their bars. */
export function useImmersiveScreen(): [boolean, (v: boolean) => void] {
  const v = useImmersive();
  useEffect(() => () => setImmersive(false), []);
  return [v, setImmersive];
}
