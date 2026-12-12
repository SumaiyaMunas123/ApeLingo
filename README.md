# අපේLingo

Mobile-first web app: photograph a Sinhala or English notice board and read the meaning in Tamil and English.

Full product rules: [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md).

## Step 1: scaffold

Project scaffold only: folders, design tokens, home screen, bottom navigation, language toggle.  
The UI is still a scaffold; database and AI features are not connected to the app yet.

## Step 2: database schema and RLS

The initial schema and Row Level Security policies are in
`supabase/migrations/20261212000000_initial_schema.sql`. The migration creates the
boards, suggestions, feedback, consents, and AI usage tables; enables RLS; limits
public board reads to verified rows; keeps suggestions and feedback private; and
creates a private `board-images` bucket. Public board and suggestion inserts are
forced to `pending`; board-image writes are reserved for the server. AI usage is
counted by device and UTC day, with a service-role-only atomic counter function.

The migration has been added to the repository but has **not** been applied to your
Supabase project. Review it and run it in the Supabase Dashboard SQL Editor before
using database-backed features. Browser values belong in `.env` only when the
Supabase client is connected; never put service-role or LLM keys there.

## How to run

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

Use the phone layout: narrow the browser window, or open Chrome DevTools → device toolbar.

## Folder map (read this once)

```
apelingo/
  docs/REQUIREMENTS.md     Product rules and data model
  .env.example             Public Supabase keys (copy to .env later)
  index.html               The HTML shell the browser loads first
  src/
    main.tsx               Starts React
    App.tsx                Routes (which page for which URL)
    index.css              Colours, fonts, Tailwind
    pages/                 One file per screen
    components/layout/     Header, bottom nav, page frame
    components/ui/         Small reusable pieces (button, card, badge)
    components/home/       Home-screen pieces
    context/               Language toggle state
    i18n/                  Tamil / English strings
    lib/                   Helpers (device id). Supabase client comes in step 2
    types/                 Shared TypeScript types
  supabase/                Empty on purpose — migrations + Edge Functions in later steps
```

## How to test step 1

1. `npm run dev` and open the app on a phone-sized screen.
2. You should see **අපේLingo**, a large red camera button, and a bottom bar.
3. Switch **தமிழ் / English**. Labels should change. The name **අපේ** stays in Sinhala.
4. Camera / type actions should show a clear “coming in a later step” message — they must **not** upload or call an AI.
5. Bottom tabs: Home works; Search and History are placeholder screens.
6. `/admin` is a locked placeholder (real admin comes in step 6).

## What you need before step 2

1. A **Supabase** account and a new project (tell me when it is ready).
2. Later, for step 4: an **LLM API key with image input** (OpenAI or Gemini). We will store it only on the server.
