# SDA All-in-One design system

Source of truth: [`tokens.json`](tokens.json). The app reads it directly (`src/ui/theme.ts`), so changing a token changes the app.

## What was fixed in the tokens

| Token | Was | Now | Why |
|---|---|---|---|
| `error`, `on-error`, `error-container`, `on-error-container` (light and dark) | all `hsl(300, 100%, 50%)` (magenta placeholder) | a proper red set: light `hsl(0,75%,42%)` / white / `hsl(6,100%,92%)` / `hsl(356,100%,29%)`; dark `hsl(6,100%,84%)` / `hsl(357,100%,21%)` / `hsl(356,100%,29%)` / `hsl(6,100%,92%)` | Every pair was the same colour, so error text was invisible. All pairs now pass 6:1 or better. |
| dark `background`, `surface`, `surface-dim`, `surface-bright`, `surface-container-lowest/container/high/highest` | `hsl(300, 100%, 50%)` (same placeholder) | a deep maroon ramp built from the existing dark `surface-container-low` (`hsl(332,100%,12%)`): 4% to 22% lightness | Dark mode had magenta backgrounds. |
| dark `primary` | `hsl(267, 60%, 31%)` (the light value, 2:1 on dark) | `hsl(267, 100%, 86%)` | Dark mode needs the light tone of the brand colour; `on-primary` was already set for it. |
| dark `inverse-primary` | `hsl(266, 39%, 47%)` | `hsl(267, 60%, 31%)` | Mirror of the light primary, as in the light set. |
| `shadow-glow-*` | hues 256, 259, 340, 0 | 267, 213, 99, 0 | Match the actual primary, secondary, tertiary and error hues. |
| `font-family-display` | Playfair Display | Advent Sans Logo | Your choice of display face (OFL 1.1, `assets/fonts/AdventSans-Logo.otf`). |

Nothing else changed. Light-mode colour roles are exactly as supplied.

## Colour

- **One accent:** `primary` (deep purple) carries every action, selected state and progress mark. `primary-container` is the soft version for selected chips, the active tab pill and secondary buttons.
- **Surfaces:** page = `background`; cards and sheets = `surface-container-low`; pressed and track fills = `surface-container-high`. Cards are filled, not outlined.
- **Lines:** `outline-variant` for borders. `outline` is never used for text: it is 4.35:1 on light surfaces (needs 4.5).
- **Faint text** (dates, placeholders, captions) is `on-surface` blended into `background` (75% light, 70% dark), which passes 4.5:1 on every surface in light, sepia and dark.
- **Covers** (lesson quarters, books) use the light-mode `primary`, `secondary`, `tertiary` and `inverse-surface` in every theme, with white type (6.5:1 or better; the softer 82% white captions stay above 5:1).
- **Themes:** Auto (follows the phone), Light, Sepia (warm paper for long reading, same brand roles), Dark.

## Type

| Role | Face | Size / line |
|---|---|---|
| Display (greeting, chapter and lesson titles, hymn number) | Advent Sans | 30/38, 24/30, 28/34; hymn number 72 |
| Heading | Open Sans SemiBold | 16/22 |
| Body | Open Sans | 15/22 |
| Small | Open Sans | 13/18 |
| Label | Open Sans SemiBold, uppercase, +1 tracking | 12/16 |
| Reading (Bible, EGW, lessons) | Open Sans | 18/30, scaled by the reader's text size |

Advent Sans has one weight, so it is used only for display moments; Open Sans does the work everywhere else.

## Shape, space, elevation

- Radius: 8 (`radius-md`) small controls, 16 (`radius-xl`) cards and keys, 24 (`radius-2xl`) sheets and covers, full for pills and buttons.
- Spacing follows the 4px token scale; screens use 20 side padding.
- Elevation levels 1 to 4 map the `elevation-*` tokens to native shadow props. Used sparingly: segmented control thumb, toasts, floating bars.

## Icons

Ionicons (outline at rest, filled when active). Kept as is.
