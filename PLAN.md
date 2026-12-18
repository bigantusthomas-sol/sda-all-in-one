# SDA All-in-One — Prototype Build Plan

**Status:** Draft for approval · nothing built yet
**Goal:** A working, clickable prototype of the MVP described in the PRD (§21), shaped so its code becomes the real app instead of being thrown away.

---

## 1. What "working end-to-end" means here

A user can, on a phone or in a browser, with no account:

1. Open **Home**, see today's lesson, verse of the day, recent items and shortcuts.
2. Open **Sabbath School**, pick a division, read a lesson day, move between days.
3. Tap a **Bible reference** in the lesson → Bible opens at that passage → **Back** returns to the same spot in the lesson.
4. Tap a **related EGW reading** in the lesson → the Library opens at that chapter → Back returns to the lesson.
5. Open the **Hymnal**, type `405` on the keypad, and land on that hymn in one tap. Use Previous/Next, mark it as a favourite, play audio (sample).
6. Read the **Bible**, switch translations without losing the verse, compare two side by side, highlight/bookmark/note a verse.
7. Run **universal search** ("faith") and get results grouped as Bible / Sabbath School / Hymnal / EGW, with filter chips.
8. Open **My Study** (notes, bookmarks, favourites, history). Everything persists across reloads.
9. **Offline:** turn off the network and everything already loaded still works. There's a simple Downloads screen that shows per-resource size and status.

**Out of scope for the prototype:** registered accounts and sync (Supabase, Phase 6), the admin CMS, real audio and score licensing, and tablet layouts.

---

## 2. Tech choice

| Layer | Choice | Why |
|---|---|---|
| App framework | **Expo (React Native) + TypeScript + expo-router** | Matches PRD §12. One codebase runs on **web (PWA)**, Android and iOS, so the prototype becomes Phase 1. |
| Run targets | Web in the browser pane now; phone via the **Expo Go** app (free) | $0 (PRD §13) |
| Local storage | AsyncStorage (localStorage on web) behind one `storage` module | Guest mode now; can be swapped for SQLite or synced to Supabase later without touching the screens |
| Search | Prebuilt in-memory index over the bundled content (MiniSearch, MIT) | Works offline; results are tagged by module |
| Offline (web) | Service worker caches the app shell and content JSON | Covers PRD §9 for the PWA |
| State | React context + small hooks (no Redux) | Keeps the prototype small |

Everything used is open source and free. No paid services.

---

## 3. Content: what I'll use (licensing-safe, PRD §14)

| Module | Prototype content | Rights |
|---|---|---|
| Bible | **KJV** and **WEB** (World English Bible), full text, from public-domain JSON on GitHub | Both are public domain. NKJV/NIV/ESV/NLT are left out until licensed. |
| Hymnal | About 25 **public-domain hymn texts** (e.g. *Holy, Holy, Holy*; *Amazing Grace*; *Rock of Ages*), keyed by sample numbers, **plus a stub entry at 405** so the demo flow works. Score = placeholder image; audio = one short public-domain sample or a silent stub. | Texts are pre-1929. **The 1985 SDA Hymnal numbering and arrangements are not used as-is**, and the screen says the content is sample data. |
| Sabbath School | **One sample quarter I write myself**, in the official structure (7 days, memory text, Bible refs, questions, EGW links), for Adult plus one children's division. The other divisions show "Coming soon". | Original placeholder text. No copying of GC Sabbath School material. |
| EGW Library | **Steps to Christ** (1892) in full, plus chapter lists only for 2–3 other books | The 1892 text is public domain. Taken from a public-domain source (Project Gutenberg). |

Every content file gets the metadata block from PRD §14.5: source, edition, date imported, rights status and offline flag.

---

## 4. Screens and the references behind them (Mobbin research)

Mobbin has very few Bible or hymnal apps, so I used the closest proven patterns.

| Screen | Pattern taken | Reference |
|---|---|---|
| **Home** | Date strip and greeting at top, two large primary cards, then content cards | [5 Minute Journal](https://mobbin.com/screens/c646388c-417c-43dd-9d8b-9482b0d6720e?utm_source=claude-code&utm_medium=ai-assistant&utm_source_platform=mcp) |
| **Hymn number lookup** | One large number display; below it, the **live hymn title as you type**; big rounded keys; one "Open" button | [How We Feel](https://mobbin.com/screens/0f8f7675-016f-48ec-a5c4-b18eba68350c?utm_source=claude-code&utm_medium=ai-assistant&utm_source_platform=mcp), [Cash App](https://mobbin.com/screens/2028ff73-6093-4f97-b266-0e0fb8c060fa?utm_source=claude-code&utm_medium=ai-assistant&utm_source_platform=mcp) |
| **Reader (Bible / EGW / lesson)** | Serif reading column, chapter heading, progress cue, floating pill toolbar (Contents · Search · Aa · Bookmark) | [Apple Books](https://mobbin.com/screens/deb26c2b-9819-41c6-8d6a-bb53b14ed2c4?utm_source=claude-code&utm_medium=ai-assistant&utm_source_platform=mcp) |
| **Reading settings** | Compact sheet: 4 theme dots (Light / Sepia / Dusk / Dark) and an Aa size slider | [Blinkist](https://mobbin.com/screens/59c25ef7-b6d3-414b-b736-421f755abc6c?utm_source=claude-code&utm_medium=ai-assistant&utm_source_platform=mcp), [Fable](https://mobbin.com/screens/8ed9301b-98de-4652-8715-c364cd8d8cab?utm_source=claude-code&utm_medium=ai-assistant&utm_source_platform=mcp) |
| **Universal search** | Filter chips (All · Bible · Lessons · Hymns · EGW), results grouped by module with "Show more" | [Base](https://mobbin.com/screens/110c99ad-b6c8-4422-ae9b-4fdaf6ecd279?utm_source=claude-code&utm_medium=ai-assistant&utm_source_platform=mcp), [stoic.](https://mobbin.com/screens/df945433-8146-42c6-bcde-924db169908b?utm_source=claude-code&utm_medium=ai-assistant&utm_source_platform=mcp) |
| **Lesson day** | Sun–Sat day strip at top; Prev / Mark complete / Next bar at the bottom | [Mindvalley](https://mobbin.com/screens/e708fb21-735e-4524-9fa6-eef285e00aa8?utm_source=claude-code&utm_medium=ai-assistant&utm_source_platform=mcp), [5 Minute Journal](https://mobbin.com/screens/c646388c-417c-43dd-9d8b-9482b0d6720e?utm_source=claude-code&utm_medium=ai-assistant&utm_source_platform=mcp) |
| **Callouts in lessons** (memory text, EGW reading) | Tinted "Key takeaway" style card | [Life Reset](https://mobbin.com/screens/d01e9a25-0af7-4676-ab13-59b4c5073667?utm_source=claude-code&utm_medium=ai-assistant&utm_source_platform=mcp) |

**Design direction:** calm and print-like. Warm paper background, a serif for reading (Source Serif 4, OFL) and a sans for UI (Inter, OFL), one deep accent colour, and light and dark themes. Bottom tabs: **Home · Lessons · Bible · Hymnal · Library**, with search in each header and My Study behind the profile avatar (PRD §11).

### The key interaction: cross-module "peek and return"
A Bible or EGW reference tapped from a lesson opens as a **stacked screen inside the Lessons tab** (not a tab switch). Back always returns to the exact scroll position. A small "Open in Bible" action jumps to the full Bible tab when the user wants to keep reading there. This directly answers PRD §6.16, §6.19 and §11.

---

## 5. Project structure

```
sda-all-in-one/
  app/                      expo-router screens
    (tabs)/index.tsx        Home
    (tabs)/lessons/...      divisions → quarter → week → day
    (tabs)/bible/...        book → chapter reader, compare
    (tabs)/hymnal/...       keypad lookup, list, hymn detail
    (tabs)/library/...      books → chapter reader
    search.tsx, study.tsx, downloads.tsx, settings.tsx
  src/
    content/                JSON + loaders (bible/kjv, bible/web, hymns, lessons, egw)
    lib/refs.ts             parse "John 3:16-18" → {book, ch, v}
    lib/search.ts           index builder + query
    lib/storage.ts          notes, bookmarks, highlights, progress, history
    ui/                     Reader, PillToolbar, Keypad, ResultGroup, Card, Sheet, theme
  scripts/                  build-content.ts (normalise sources, add rights metadata)
```

---

## 6. Build order (each step leaves something you can run)

1. **Scaffold**: Expo + TS + router, tabs, theme tokens, fonts, light/dark. Runs on web.
2. **Content pipeline**: fetch KJV, WEB and Steps to Christ; normalise them into JSON with rights metadata; write the sample lesson quarter and hymns.
3. **Bible**: book/chapter picker, reader, translation switch keeping the verse, compare view, verse actions (highlight / bookmark / note).
4. **Hymnal**: keypad lookup with live title, list and title/lyric search, hymn detail, prev/next, favourites, audio stub, score viewer with zoom.
5. **Sabbath School**: divisions, quarter, week, day strip, tappable Bible refs, EGW card, notes, progress.
6. **EGW Library**: book list, chapter reader, resume position, bookmarks.
7. **Universal search** and **My Study**.
8. **PWA/offline**: service worker, Downloads screen with sizes, offline badge.
9. **Verify**: walk through all 9 scenarios in §1 in the browser pane on a phone-sized viewport (including offline), fix what breaks, and send you screenshots.

---

## 7. Things you should know or decide

- **Downloads I'll make:** `npm install` of Expo and open-source packages; the public-domain KJV and WEB JSON from GitHub (about 4–5 MB each); Steps to Christ from Project Gutenberg. Approving this plan approves these downloads.
- **Hymn 405 and real hymnal content** need permission from the SDA Hymnal rights holder before launch. The prototype uses clearly labelled sample data.
- **Sabbath School content** needs a source agreement (PRD §14.3). The prototype's lesson text is my own placeholder.
- **Location:** builds into `Bigger thomas content/sda-all-in-one/`. Let me know if you'd rather put it somewhere else (e.g. its own folder or Git repo).
