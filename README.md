# Brain Trail 🧠

> Daily microlearning. Build knowledge one trail at a time.

A premium, game-like, offline-first microlearning Progressive Web App for Android.
Stack: **Next.js · TypeScript · Tailwind CSS · localStorage · PWA**

---

## Setup

### Install & run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npx tsc --noEmit   # type check
```

---

## Install on Android

### Recommended — Deploy to Vercel (free, HTTPS automatic)

1. Push repo to GitHub
2. Import at vercel.com → auto-detected, zero config
3. Open Vercel URL in Chrome on Android
4. Chrome menu ⋮ → **Add to Home Screen** → **Add**

### Local network

1. `npm run dev`, find your IP with `ipconfig` / `ifconfig`
2. Open `http://YOUR_IP:3000` in Chrome on Android
3. Tap ⋮ → Add to Home Screen

---

## Importing Content Packs

1. Open the Google Drive folder in Settings (link pre-filled)
2. Download a `.json` content pack to your device
3. Settings → **Import Content Pack** → select the file
4. Content is stored locally and works offline immediately

**Drive folder:** `https://drive.google.com/drive/folders/1swN2RnRg7Z7ibpR8hbUeA_GMmanURJxG`

See `content-pack-schema.md` for the full spec.
See `example-content-pack.json` for a working Te Araroa example.

---

## What Works Offline

✅ Lessons, quiz, flashcards, review, XP, streaks, progress, import, export
❌ YouTube video links (shown as "Video needs internet")

---

## Project Structure

```
app/              pages (Home, Learn, Review, Library, Progress, Settings)
lib/storage/      localStorage abstraction (XP, badges, export, import)
lib/review/       spaced repetition engine
lib/session/      daily session generator
data/seed.ts      starter content (15 lessons, 20 vocab, 20 flashcards)
types/index.ts    all TypeScript types
public/           manifest.json, sw.js, icons
```

---

## Spaced Repetition Intervals

| Rating | Next review |
|---|---|
| Again | Same day |
| Hard | 1 day |
| Good | 3 days |
| Easy | 7 days |

---

## Starter Content

| Topic | Lessons |
|---|---|
| Philosophy | Stoic Control, Memento Mori, First Principles |
| Technology | GPS, AI/LLMs, Internet Packets |
| History | Roman Roads, Black Death, Silk Road |
| Fitness | Zone 2 Training, Sleep, Compound Movements |
| Organisation | Capture System, Weekly Reset, Friction Reduction |

Plus 20 vocabulary cards + 20 general knowledge flashcards. All original content.

---

## Known Limitations

- No cloud sync (progress on device only — export/import for backups)
- Push reminders UI is built; backend required for scheduled delivery
- No user accounts (single-user MVP)
- YouTube requires internet
- localStorage ~5MB limit (IndexedDB abstraction ready when needed)

---

## Recommended Next Steps

1. **Cloud sync** — Supabase or Firebase. Storage layer already abstracted.
2. **Push reminders** — Web Push + VAPID + small Node backend.
3. **More content packs** — Te Araroa, Human Behaviour, Memory techniques.
4. **Capacitor wrapper** — True Android APK for Play Store.
5. **AI lessons** — Claude API for on-demand lesson generation.

---

## Stack

| | |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS + CSS custom properties |
| Storage | localStorage (abstracted in lib/storage) |
| Fonts | Syne + DM Sans (Google Fonts) |
| PWA | Web App Manifest + Service Worker |

No backend. No auth. No paid APIs.
