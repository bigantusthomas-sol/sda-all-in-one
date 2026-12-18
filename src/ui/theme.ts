/**
 * SDA All-in-One design system.
 * Colour roles come from design/tokens.json (Material 3 style roles, light and dark).
 * Screens use the short aliases (bg, surface, text, accent...) which map onto those roles,
 * plus `c` for the full role set when a component needs a specific one.
 */
import tokens from '../../design/tokens.json';

export type ThemeName = 'system' | 'light' | 'sepia' | 'dark';
export type Scheme = 'light' | 'sepia' | 'dark';

type RoleKey =
  | 'primary' | 'onPrimary' | 'primaryContainer' | 'onPrimaryContainer'
  | 'secondary' | 'onSecondary' | 'secondaryContainer' | 'onSecondaryContainer'
  | 'tertiary' | 'onTertiary' | 'tertiaryContainer' | 'onTertiaryContainer'
  | 'error' | 'onError' | 'errorContainer' | 'onErrorContainer'
  | 'background' | 'onBackground' | 'surface' | 'onSurface' | 'surfaceVariant' | 'onSurfaceVariant'
  | 'outline' | 'outlineVariant' | 'inverseSurface' | 'inverseOnSurface' | 'inversePrimary'
  | 'surfaceDim' | 'surfaceBright' | 'surfaceContainerLowest' | 'surfaceContainerLow'
  | 'surfaceContainer' | 'surfaceContainerHigh' | 'surfaceContainerHighest';
export type Roles = Record<RoleKey, string>;

export type Palette = {
  /** Full colour-role set from the tokens. */
  c: Roles;
  bg: string; surface: string; surfaceAlt: string; text: string; textSoft: string; textFaint: string;
  border: string; accent: string; accentSoft: string; onAccent: string; onAccentSoft: string; link: string; danger: string;
  success: string; successSoft: string; onSuccessSoft: string;
  highlight: Record<string, string>;
  scrim: string;
  dark: boolean;
};

// ---------- token parsing ----------
function hslToHex(v: string): string {
  const [h, s, l] = (v.match(/[\d.]+/g) ?? ['0', '0', '0']).map(Number);
  const S = s / 100, L = l / 100;
  const a = S * Math.min(L, 1 - L);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    return L - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };
  return '#' + [f(0), f(8), f(4)].map((x) => Math.round(x * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
}
const camel = (k: string) => k.replace(/-color$/, '').replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
function roles(set: Record<string, string>): Roles {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(set)) out[camel(k)] = hslToHex(v);
  return out as Roles;
}

/**
 * Light mode: soft grey page, white cards, near-black text, one violet accent, green only for
 * "done" (taste: t-color-soft-grey-light-mode). Dark mode keeps the token palette.
 */
const LIGHT: Roles = {
  ...roles(tokens.color.light),
  primary: '#6A4BD8', onPrimary: '#FFFFFF', primaryContainer: '#ECE8FC', onPrimaryContainer: '#3A2391',
  inversePrimary: '#C9B8FF',
  tertiary: '#1E9A52', onTertiary: '#FFFFFF', tertiaryContainer: '#DCF4E5', onTertiaryContainer: '#0B5A2E',
  background: '#F2F2F5', onBackground: '#141418', surface: '#F2F2F5', onSurface: '#141418',
  surfaceDim: '#E6E6EB', surfaceBright: '#FFFFFF',
  surfaceContainerLowest: '#FFFFFF', surfaceContainerLow: '#FFFFFF', surfaceContainer: '#F7F7F9',
  surfaceContainerHigh: '#ECECF1', surfaceContainerHighest: '#E3E3EA',
  surfaceVariant: '#ECECF1', onSurfaceVariant: '#5A5A66', outline: '#8A8A96', outlineVariant: '#E1E1E8',
  inverseSurface: '#26262C', inverseOnSurface: '#F4F4F7',
};
const DARK = roles(tokens.color.dark);

/** Warm paper variant for long reading. Brand roles stay; only surfaces and text change. */
const SEPIA: Roles = {
  ...LIGHT,
  background: '#F5ECDD', surface: '#F5ECDD', onBackground: '#33241A', onSurface: '#33241A',
  surfaceContainerLowest: '#FBF5EA', surfaceContainerLow: '#F1E6D3', surfaceContainer: '#ECDFC9',
  surfaceContainerHigh: '#E7D8BF', surfaceContainerHighest: '#E1D0B4',
  surfaceVariant: '#E7D8BF', onSurfaceVariant: '#5C4532', outlineVariant: '#D5C0A0', outline: '#9A7450',
};

function mix(a: string, b: string, w: number): string {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return '#' + x.map((v, i) => Math.round(v * w + y[i] * (1 - w)).toString(16).padStart(2, '0')).join('').toUpperCase();
}

function palette(c: Roles, dark: boolean): Palette {
  return {
    c,
    bg: c.background,
    surface: c.surfaceContainerLow,
    surfaceAlt: c.surfaceContainerHigh,
    text: c.onSurface,
    textSoft: c.onSurfaceVariant,
    // Faint text = on-surface blended into the background. The tokens' outline colour is kept
    // for borders: it is under 4.5:1 on light surfaces and very loud as text in dark mode.
    textFaint: mix(c.onSurface, c.background, dark ? 0.7 : 0.75),
    border: c.outlineVariant,
    accent: c.primary,
    accentSoft: c.primaryContainer,
    onAccent: c.onPrimary,
    onAccentSoft: c.onPrimaryContainer,
    link: c.primary,
    danger: c.error,
    success: c.tertiary,
    successSoft: c.tertiaryContainer,
    onSuccessSoft: c.onTertiaryContainer,
    highlight: dark
      ? { yellow: '#5E4B12', green: c.tertiaryContainer, blue: c.secondaryContainer, pink: c.primaryContainer }
      : { yellow: '#FBE6A2', green: '#D6F2C6', blue: '#D7E6FD', pink: '#ECDCFF' },
    scrim: dark ? 'rgba(0,0,0,0.6)' : 'rgba(20,20,24,0.32)',
    dark,
  };
}

export const PALETTES: Record<Scheme, Palette> = {
  light: palette(LIGHT, false),
  sepia: palette(SEPIA, false),
  dark: palette(DARK, true),
};

/** Resolve a saved theme setting (including old values) to a palette key. */
export function resolveScheme(theme: string, system: 'light' | 'dark' | null | undefined): Scheme {
  if (theme === 'light' || theme === 'sepia' || theme === 'dark') return theme;
  if (theme === 'dusk') return 'dark';
  return system === 'dark' ? 'dark' : 'light';
}

// ---------- type ----------
/** Advent Sans for display moments; Open Sans for UI and reading (tokens: font-family-sans). */
export const FONTS = {
  display: 'AdventSans',
  ui: 'OpenSans_400Regular',
  uiMedium: 'OpenSans_500Medium',
  uiBold: 'OpenSans_600SemiBold',
  uiHeavy: 'OpenSans_700Bold',
  reading: 'OpenSans_400Regular',
  readingItalic: 'OpenSans_400Regular_Italic',
  readingBold: 'OpenSans_700Bold',
};

const rem = (v: string) => Math.round(parseFloat(v) * 16);
const T = tokens.typography;
/** Font sizes from the tokens, in px (1rem = 16). */
export const SIZE = {
  xs: rem(T['font-size-xs']), sm: rem(T['font-size-sm']), base: rem(T['font-size-base']), lg: rem(T['font-size-lg']),
  xl: rem(T['font-size-xl']), '2xl': rem(T['font-size-2xl']), '3xl': rem(T['font-size-3xl']), '4xl': rem(T['font-size-4xl']),
  '5xl': rem(T['font-size-5xl']), '6xl': rem(T['font-size-6xl']), '7xl': rem(T['font-size-7xl']),
};
export const LEADING = {
  none: T['line-height-none'], tight: T['line-height-tight'], snug: T['line-height-snug'],
  normal: T['line-height-normal'], relaxed: T['line-height-relaxed'], loose: T['line-height-loose'],
};

// ---------- space, radius, elevation ----------
/** Spacing scale from the tokens (px). */
export const SPACE = { 0: 0, 0.5: 2, 1: 4, 1.5: 6, 2: 8, 2.5: 10, 3: 12, 3.5: 14, 4: 16, 5: 20, 6: 24, 7: 28, 8: 32, 10: 40, 12: 48, 16: 64 } as const;

const R = tokens.borderRadius;
export const RADIUS = {
  xs: rem(R['radius-xs']), sm: rem(R['radius-md']), md: rem(R['radius-xl']), lg: rem(R['radius-2xl']),
  xl: rem(R['radius-3xl']), pill: 9999,
};

/** Elevation levels as React Native shadow props (web turns these into box-shadow). */
export const ELEVATION = {
  0: {},
  1: { shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 3, shadowOffset: { width: 0, height: 1 }, elevation: 1 },
  2: { shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 6, shadowOffset: { width: 0, height: 3 }, elevation: 3 },
  3: { shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 6 },
  4: { shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 20, shadowOffset: { width: 0, height: 10 }, elevation: 8 },
} as const;

export const THEME_OPTIONS: { key: ThemeName; label: string }[] = [
  { key: 'system', label: 'Auto' }, { key: 'light', label: 'Light' }, { key: 'sepia', label: 'Sepia' }, { key: 'dark', label: 'Dark' },
];

/** Cover tiles (lesson quarters, books) keep their deep light-mode role colours in every theme,
 *  so white type on them always reads (6.5:1 or better against white). */
export const COVERS: Record<string, string> = {
  primary: LIGHT.primary, secondary: LIGHT.secondary, tertiary: LIGHT.tertiary, maroon: LIGHT.inverseSurface,
};
export const ON_COVER = '#FFFFFF';
export const ON_COVER_SOFT = 'rgba(255,255,255,0.82)';
export const coverColor = (key: string) => COVERS[key] ?? key;
