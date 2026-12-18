# SDA All-in-One

Expo (React Native) + TypeScript + Expo Router. One codebase for the web (installable PWA), Android and iOS.
Built from `PLAN.md` (approved 2026-12-18). Guest mode only: everything is stored on the device.
Design system: [`design/DESIGN-SYSTEM.md`](design/DESIGN-SYSTEM.md) (tokens in `design/tokens.json`, display face Advent Sans, UI and reading face Open Sans, Ionicons).

## Run it

```powershell
npm install
npx expo start --web          # dev server in the browser (http://localhost:8081)
npx expo start                # then scan the QR code with the free Expo Go app on a phone
```

Installable / offline web build:

```powershell
npm run build:web             # expo export + service worker + manifest → dist/
npm run serve                 # http://localhost:8090 (stop the server to test offline)
```

Publish it as a website on Vercel (`vercel.json` tells Vercel to run `npm run build:web` and serve `dist`):

```powershell
vercel --prod
```

## Using it on a phone (no app store)

Open the site in the phone's browser, then:

- **iPhone / iPad:** Safari, tap Share, then **Add to Home Screen**. (iOS 16.4+ also allows this from Chrome and Edge's Share menu.) It opens full screen with its own icon and works offline. iOS never shows an install pop-up, so the app's Home screen card shows these steps.
- **Android:** Chrome shows **Install app** (the card on Home triggers it), or use the ⋮ menu, then **Install app** / **Add to Home screen**.
- In-app browsers (Instagram, Facebook, WhatsApp) can't install: open the link in Safari or Chrome first.

Notes, highlights and downloads stay on that device. On iPhone, a home-screen app keeps its own storage, separate from Safari's.

Regenerate icons after changing the brand colour or font: `npm run icons` (needs Python with Pillow).

## Rebuild the content JSON from the public-domain sources (see `scripts/build-content.mjs` for the files it expects):

```powershell
node scripts/build-content.mjs <folder-with-downloads>
```

## What works end to end

| PRD | Feature | Where |
|---|---|---|
| §8 | Home dashboard: today's lesson, Bible/Hymnal/Library/My Study shortcuts, hymn-number field, verse of the day, recently opened | `src/app/(tabs)/index.tsx` |
| §6.1–6.5 | Sabbath School: 7 divisions, quarter → week → day, Sab–Fri day strip, memory text, discussion questions, notes, mark as read, resume | `src/app/(tabs)/lessons/` |
| §6.16, §11 | Tap a Bible reference in a lesson → passage opens stacked on the lesson → Back returns to the same spot; "Open in Bible" moves to the Bible tab | `lessons/passage.tsx` |
| §6.19 | Related Ellen G. White reading in a lesson → opens stacked, Back returns; "Open in Library" | `lessons/egw.tsx` |
| §6.6–6.11 | Hymnal: big number keypad with live title (also physical keyboard on web), browse/search by title, lyrics or topic, favourites, recent, prev/next, demo audio player, placeholder score with zoom | `src/app/(tabs)/hymnal/` |
| §6.12–6.15 | Bible: book/chapter picker, KJV / ASV / BBE, switching translation keeps the position, side-by-side compare, highlight (4 colours), bookmark, note, text size + 4 reading themes | `src/app/(tabs)/bible/` |
| §6.17–6.18 | Library: *Education* and *The Great Controversy*, chapters, resume position, paragraph bookmark/highlight/note | `src/app/(tabs)/library/` |
| §7 | Universal search over all four libraries, grouped by module with filter chips, "Go to John 3:16" and hymn-number shortcuts, works offline | `src/app/search.tsx`, `src/lib/search.ts` |
| §6.21–6.23 | My Study: notes, bookmarks, highlights, favourite hymns, history | `src/app/study.tsx` |
| §9 | Downloads manager with progress, sizes, remove, storage use; KJV + Education download automatically; PWA service worker for the app shell | `src/app/downloads.tsx`, `src/lib/content.ts`, `scripts/make-sw.mjs` |
| §14.5 | Rights metadata on every content file; About screen lists sources and rights | `src/app/about.tsx` |

## Content and rights

- **Bible**: KJV, ASV (1901) and Bible in Basic English — public domain (JSON from github.com/thiagobodruk/bible and github.com/scrollmapper/bible_databases).
- **Ellen G. White**: *Education* (1903) and *The Great Controversy* (1911), public-domain first editions from Project Gutenberg (#62102, #25833). *Steps to Christ* is not on Gutenberg, so it was swapped for these two.
- **Hymnal**: numbered exactly like the *Seventh-day Adventist Hymnal* (1985), 1 to 695, from the Advent Hymnals transcription (github.com/adventHymnals/seventh-day-adventist-hymnal-v4), built with `node scripts/import-sdah-hymnal.mjs`. Words are shown for 286 hymns whose texts are public domain: found in *Christ in Song* (1908) or an earlier Advent hymnal, or hand-checked (author or publication before 1931; US rule). The other 409 show number, title and first line, and point to the printed hymnal, because their words are still under copyright. *Christ in Song* data (`src/content/hymnal-cis.json`) is kept as an input to that check.
- **Sabbath School**: the official current quarter (Standard Adult, InVerse, Easy Reading), read live from Adventech's public API (`src/lib/sabbathSchool.ts`). Only titles and dates are stored on the device. The lesson text is © General Conference, so each day is shown from Adventech's own reader in a frame and is never copied into this app. Showing the text natively in the app would need written permission from the General Conference.

## Known limits

- Accounts and sync (Supabase) are Phase 6; the data layer (`src/lib/store.tsx`) uses stable ids and timestamps so it can sync later.
- On phones (Expo Go), content streams from the dev server; device file storage comes with the native build.
- Content files are versioned by hash (`src/content/versions.json`, refreshed by `build:web`): when a Bible or book file changes, installed copies re-download on next launch.
- Two open browser tabs each keep their own copy of your notes, so the last tab to save overwrites the other.
- Audio and score are placeholders until licensed material exists.
