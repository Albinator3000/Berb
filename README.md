# 🐦 Berb

Personalized daily knowledge bites — a PWA with animated fruit-duck mascots.

Built for a semi-pro soccer player, DJ/music producer, poker player, and lifelong tech learner.

## Features

- **AI-generated bites** via Claude (`claude-sonnet-4-6`) across 7 categories
- **Animated mascots**: Kim (Home), Reginald (Explore), Mapple (Saved)
- **Swipe navigation** — left/right to cycle bites, tap bookmark to save
- **Push notifications** via Web Push / VAPID
- **Offline support** via PWA service worker (`@ducanh2912/next-pwa`)
- **SQLite storage** (`better-sqlite3`) for bites and push subscriptions

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Set up environment variables

```bash
cp .env.example .env.local
```

Then fill in `.env.local`:

```env
# Get from https://console.anthropic.com
ANTHROPIC_API_KEY=sk-ant-...

# Generate VAPID keys:
npm run generate-vapid-keys
# Copy the output into:
VAPID_PUBLIC_KEY=...
VAPID_PRIVATE_KEY=...
VAPID_EMAIL=mailto:your@email.com
NEXT_PUBLIC_VAPID_PUBLIC_KEY=...  # same as VAPID_PUBLIC_KEY
```

### 3. Run the dev server

```bash
npm run dev
```

App runs at http://localhost:3000

## Routes

| Route | Description | Mascot |
|---|---|---|
| `/` | Home — daily bite card | Kim |
| `/explore` | Browse by category | Reginald |
| `/saved` | Bookmarked bites | Mapple |
| `/settings` | Push notifications + preferences | — |

## API Routes

| Endpoint | Method | Description |
|---|---|---|
| `/api/generate` | `POST {category}` | Generate a knowledge bite via Claude |
| `/api/subscribe` | `POST` | Save push subscription |
| `/api/subscribe` | `DELETE` | Remove push subscription |
| `/api/notify` | `POST {title, body, url}` | Trigger push to all subscribers |
| `/api/bites/:id/save` | `POST` | Toggle saved state |
| `/api/bites/saved` | `GET` | Get all saved bites |

## Loading on Your Phone via ngrok

```bash
# Install ngrok: https://ngrok.com
npm run dev  # Terminal 1

ngrok http 3000  # Terminal 2
```

Open the `https://...ngrok-free.app` URL on your phone. In Safari (iOS) or Chrome (Android):
- **iOS**: Share → "Add to Home Screen"
- **Android**: browser menu → "Add to Home Screen" / "Install App"

For push notifications to work, you need the **ngrok HTTPS URL** (not localhost).

## Content Categories

| Category | Description |
|---|---|
| `culture` | Expanding perspectives |
| `social-wit` | Clever responses to social situations |
| `soccer` | Semi-pro sports, turning sports into investment |
| `music-production` | DJing, production tips |
| `poker` | Strategy & mindset |
| `music` | Ear training, music theory, artist discovery |
| `tech-tools` | AI agents, emerging languages, life optimization |

## Mascots

- **Kim** — White fluffy duck peeking from a yellow banana peel. Calm, curious.
- **Reginald** — Fat yellow banana-shaped duck. Chaotic, funny.
- **Mapple** — Round green plump duck with pink cheeks. Sweet, encouraging.

All are hand-drawn SVGs with CSS keyframe animations (bob/float, wobble, bounce, blink).

## Tech Stack

- Next.js 14 (App Router) + TypeScript
- Tailwind CSS
- `@ducanh2912/next-pwa` — service worker + PWA
- `web-push` — VAPID push notifications
- `@anthropic-ai/sdk` — Claude API
- `better-sqlite3` — local SQLite for bites + subscriptions

## Database

SQLite file: `berd.db` (auto-created on first run, gitignored).

Schema:
- `bites` — id, category, title, body, actionable, created_at, saved
- `push_subscriptions` — endpoint, p256dh, auth, created_at
