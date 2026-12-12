# අපේLingo

Mobile-first web app: photograph a Sinhala or English notice board and read the meaning in Tamil and English.

Full product rules: [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md).

## Step 1: scaffold

Project scaffold only: folders, design tokens, home screen, bottom navigation, language toggle.  
The UI is still a scaffold; database and AI features are not connected to the app yet.

## Step 2: database schema and RLS

The database schema and Row Level Security policies are in `supabase/migrations/`.
The migrations create the boards, suggestions, feedback, consents, AI usage,
reports, and deletion-request tables; enable RLS; limit public reads to verified
boards; keep private queues admin-only; and create a private `board-images` bucket.
Browser writes are revoked. Edge Functions will validate and perform database writes;
photo contributions use server-created signed upload URLs. AI usage is counted by
device and UTC day with a service-role-only atomic counter function.

The migrations are applied to the configured Supabase project. Database-backed
features are not connected in the UI yet. Browser values belong in `.env` only when
the Supabase client is connected; never put service-role or Gemini keys there.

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
    lib/                   Helpers (device id); browser Supabase client is added with app integration
    types/                 Shared TypeScript types
  supabase/                Database migrations; Edge Functions are added in later steps
```

## How to test step 1

1. `npm run dev` and open the app on a phone-sized screen.
2. You should see **අපේLingo**, a large red camera button, and a bottom bar.
3. Switch **தமிழ் / English**. Labels should change. The name **අපේ** stays in Sinhala.
4. Camera / type actions are not connected yet. They must not upload or call AI until the Edge Function is implemented.
5. Bottom tabs: Home works; Search and History are placeholder screens.
6. `/admin` is a locked placeholder (real admin comes in step 6).

## What is needed for later steps

1. The Supabase project and schema are ready; the browser is not connected yet.
2. Before Step 4, create a Google Gemini API key and add it to Supabase Edge Function secrets yourself. Never put it in `.env` or send it in chat.
3. Before the Contact page is finalized, provide the real contact email; none is configured in the project yet.
4. Decide how long approved contribution photos should be kept before finalizing the Privacy Policy.
